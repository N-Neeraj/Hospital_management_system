# from fastapi import FastAPI
# import requests
# router = APIRouter()

# app = FastAPI()

# def query_ollama(prompt):
#     url = "http://localhost:11434/api/generate"
#     payload = {
#         "model": "phi",  # use lighter model
#         "prompt": prompt,
#         "stream": False
#     }
#     response = requests.post(url, json=payload)
#     return response.json()["response"]

# @app.post("/generate-diet")
# def generate_diet(data: dict):
#     prompt = f"""
# You are a clinical nutrition expert AI in a hospital.

# Patient Name: {data['name']}
# Age: {data['age']}
# Gender: {data['gender']}
# Medical Concern: {data['concern']}

# Generate:
# 1. Foods to Eat
# 2. Foods to Avoid
# 3. Sample One Day Diet Plan
# 4. Why this diet helps
# """

#     result = query_ollama(prompt)

#     return {"diet_plan": result}

from fastapi import APIRouter
import requests

router = APIRouter()   # ✅ important

def query_ollama(prompt):
    url = "http://localhost:11434/api/generate"
    payload = {
        "model": "phi",
        "prompt": prompt,
        "stream": False
    }
    response = requests.post(url, json=payload)
    return response.json()["response"]

@router.post("/generate-diet")   # ✅ use router, NOT app
def generate_diet(data: dict):
    prompt = f"""
You are a clinical nutrition expert AI in a hospital.

Patient Name: {data['name']}
Age: {data['age']}
Gender: {data['gender']}
Medical Concern: {data['concern']}

Generate:
1. Foods to Eat
2. Foods to Avoid
3. Sample One Day Diet Plan
4. Why this diet helps
"""

    result = query_ollama(prompt)

    return {"diet_plan": result}