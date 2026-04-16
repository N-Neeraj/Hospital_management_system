from fastapi import APIRouter, Request, Depends, Form
from sqlalchemy.orm import Session
from database import get_db
import models.user as user_model
import models.appointment as appointment_model
from services.twilio_service import twilio_service
from core.config import settings
from datetime import datetime
import re

router = APIRouter()

@router.post("/whatsapp")
async def handle_whatsapp_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    form_data = await request.form()
    
    # Ex: 'whatsapp:+1234567890'
    from_number = form_data.get("From", "")
    body = form_data.get("Body", "").strip()
    
    # Remove 'whatsapp:' prefix to match db schema if needed
    clean_number = from_number.replace('whatsapp:', '')
    
    # 1. Identify user role based on number
    admin_clean = settings.ADMIN_WHATSAPP_NUMBER.replace('whatsapp:', '')
    
    if clean_number[-10:] == admin_clean[-10:]:
        # It's an admin message (ACCEPT <id> or REJECT <id>)
        handle_admin_message(body, db)
    else:
        # It's a patient message
        handle_patient_message(clean_number, body, db)
        
    return {"status": "success"}

def handle_admin_message(body: str, db: Session):
    parts = body.split(" ")
    if len(parts) >= 2:
        command = parts[0].upper()
        try:
            appointment_id = int(parts[1])
            appointment = db.query(appointment_model.Appointment).filter(
                appointment_model.Appointment.id == appointment_id
            ).first()
            
            if not appointment:
                twilio_service.send_whatsapp_message(
                    settings.ADMIN_WHATSAPP_NUMBER, 
                    f"Admin: Appointment {appointment_id} not found."
                )
                return
                
            if command == "ACCEPT":
                appointment.status = "confirmed"
                msg_status = "CONFIRMED"
            elif command == "REJECT":
                appointment.status = "cancelled"
                msg_status = "REJECTED"
            else:
                twilio_service.send_whatsapp_message(
                    settings.ADMIN_WHATSAPP_NUMBER, 
                    "Admin: Invalid command. Use ACCEPT <id> or REJECT <id>"
                )
                return
                
            db.commit()
            db.refresh(appointment)
            
            # Notify admin
            twilio_service.send_whatsapp_message(
                settings.ADMIN_WHATSAPP_NUMBER, 
                f"Admin: Appointment {appointment_id} marked as {msg_status}."
            )
            
            # Notify patient
            patient = db.query(user_model.User).filter(user_model.User.id == appointment.patient_id).first()
            if patient:
                twilio_service.send_whatsapp_message(
                    patient.phone_number,
                    f"Hello {patient.name}, your appointment with {appointment.doctor_name} on {appointment.appointment_date.strftime('%Y-%m-%d %H:%M')} has been {msg_status}."
                )
                
        except ValueError:
             twilio_service.send_whatsapp_message(
                settings.ADMIN_WHATSAPP_NUMBER, 
                "Admin: Invalid appointment ID format."
            )

def handle_patient_message(phone_number: str, body: str, db: Session):
    # Ensure patient is registered by matching the last 10 digits
    search_number = phone_number[-10:] if len(phone_number) >= 10 else phone_number
    patient = db.query(user_model.User).filter(user_model.User.phone_number.endswith(search_number)).first()
    if not patient:
         twilio_service.send_whatsapp_message(
             phone_number, 
             "You are not registered. Please register on the web portal first."
         )
         return
         
    # Parse format: "Book appointment with Dr. X on DD/MM at HH:MM"
    # Simple regex parsing
    # Let's try to extract Doctor name and Date
    match = re.search(r"with Dr\.?\s+(.+?) on (\d{1,2}/\d{1,2}) at (\d{1,2}:\d{2})", body, re.IGNORECASE)
    
    if match:
        doctor_name = match.group(1).strip()
        date_str = match.group(2)
        time_str = match.group(3)
        
        try:
            # Combine year (assume current year), date_str, time_str
            current_year = datetime.now().year
            datetime_str = f"{current_year}/{date_str} {time_str}"
            appointment_date = datetime.strptime(datetime_str, "%Y/%d/%m %H:%M")
            
            db_appointment = appointment_model.Appointment(
                patient_id=patient.id,
                doctor_name=f"Dr. {doctor_name}",
                appointment_date=appointment_date,
                status="pending"
            )
            db.add(db_appointment)
            db.commit()
            db.refresh(db_appointment)
            
            # Send confirmation response to patient
            twilio_service.send_whatsapp_message(
                 phone_number, 
                 f"Your appointment request with Dr. {doctor_name} on {appointment_date.strftime('%Y-%m-%d %H:%M')} is received and is Pending confirmation. Reference ID: {db_appointment.id}"
             )
             
            # Notify Admin
            twilio_service.send_whatsapp_message(
                 settings.ADMIN_WHATSAPP_NUMBER, 
                 f"New Appointment Request! ID: {db_appointment.id}, Patient: {patient.name}, Doctor: Dr. {doctor_name}, Date: {appointment_date.strftime('%Y-%m-%d %H:%M')}. Reply with 'ACCEPT {db_appointment.id}' or 'REJECT {db_appointment.id}'."
             )
             
        except Exception as e:
            twilio_service.send_whatsapp_message(
                 phone_number, 
                 "Error parsing date/time. Use format DD/MM at HH:MM (e.g. 25/12 at 14:00)"
             )

    else:
        twilio_service.send_whatsapp_message(
             phone_number, 
             "Invalid format. Please use: 'Book appointment with Dr. X on DD/MM at HH:MM'"
         )
