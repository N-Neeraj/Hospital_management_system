from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from typing import List
import requests
import json
import fitz  # PyMuPDF
from transformers import pipeline
from .deps import get_current_active_admin
import models.user as user_model

router = APIRouter()

# Global variables to store the summarizer and diet generator to avoid reloading on every request
summarizer = None
diet_generator = None

def get_summarizer():
    global summarizer
    if summarizer is None:
        # Using a medical-specific summarization model as found in reportsum.py
        summarizer = pipeline("summarization", model="Falconsai/medical_summarization")
    return summarizer

def get_local_diet_generator():
    """Load a lightweight local generator for diet plans as a fallback for Ollama."""
    global diet_generator
    if diet_generator is None:
        # Using a small, efficient instruction-following model
        diet_generator = pipeline("text2text-generation", model="google/flan-t5-small")
    return diet_generator

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract text from PDF using PyMuPDF."""
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text

@router.post("/summarize")
async def summarize_medical_report(
    file: UploadFile = File(...),
    current_admin: user_model.User = Depends(get_current_active_admin)
):
    """
    Summarize a medical report (PDF or TXT).
    Based on the logic in reportsum.py.
    """
    if not file.filename.endswith((".pdf", ".txt")):
        raise HTTPException(status_code=400, detail="Unsupported file format. Please upload a .pdf or .txt file.")
    
    try:
        contents = await file.read()
        if file.filename.endswith(".pdf"):
            text = extract_text_from_pdf(contents)
        else:
            text = contents.decode("utf-8")
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="The uploaded file is empty or contains no extractable text.")
        
        # Limit text length to avoid model errors (though medical reports are usually within bounds)
        # Using the medical_summarization model
        s = get_summarizer()
        
        # Chunking if text is too long (basic implementation)
        max_chunk = 1000
        if len(text) > max_chunk:
            text = text[:max_chunk]
            
        result = s(text, max_length=150, min_length=50, do_sample=False)
        summary = result[0]['summary_text']
        
        return {"summary": summary}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Summarization error: {str(e)}")

@router.post("/nutrition/generate")
async def generate_diet_plan(
    data: dict,
    current_admin: user_model.User = Depends(get_current_active_admin)
):
    """
    Generate an AI-powered nutrition diet plan using local Ollama (Mistral).
    Based on the logic in AI_Nutrition_System/app.py.
    """
    patient_name = data.get("patient_name")
    age = data.get("age")
    gender = data.get("gender")
    concern = data.get("concern")
    
    if not all([patient_name, age, gender, concern]):
        raise HTTPException(status_code=400, detail="Missing required patient information.")
        
    prompt = f"""
You are a clinical nutrition expert AI in a hospital.

Patient Name: {patient_name}
Age: {age}
Gender: {gender}
Medical Concern: {concern}

Generate:
1. Foods to Eat (bullet points)
2. Foods to Avoid (bullet points)
3. Sample One Day Diet Plan (Breakfast, Lunch, Dinner)
4. Why this diet helps (medical reasoning)

Keep it safe, professional, and concise. Be clear, safe, and medically accurate.
"""
    
    try:
        # Standard Ollama API endpoint
        url = "http://localhost:11434/api/generate"
        payload = {
            "model": "mistral",
            "prompt": prompt,
            "stream": False
        }
        
        # This assumes Ollama is running locally on the server/machine
        response = requests.post(url, json=payload, timeout=60)
        
        # Handle the case where the model is missing (Ollama returns 404)
        if response.status_code == 404:
            raise Exception("Model 'mistral' not found")
            
        response.raise_for_status()
        
        ai_response = response.json().get("response", "Could not generate a plan.")
        return {"plan": ai_response}
        
    except (requests.exceptions.RequestException, Exception) as e:
        # Fallback to Local AI Generator
        try:
            generator = get_local_diet_generator()
            result = generator(prompt, max_length=256, min_length=100, do_sample=True)
            ai_response = result[0]['generated_text']
            
            # Formatting the response a bit for better UI presentation
            # Flan-T5 often outputs plain text, so we wrap it for the UI
            return {"plan": f"(Offline Mode Fallback)\n\n{ai_response}"}
            
        except Exception as fallback_error:
            raise HTTPException(
                status_code=500, 
                detail=f"Both Ollama and Local Fallback failed. Error: {str(e)} | Fallback Error: {str(fallback_error)}"
            )


