from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models.appointment as appointment_model
import models.user as user_model
import schemas.appointment as appointment_schema
from api.deps import get_current_user, get_current_active_admin

router = APIRouter()

@router.post("/", response_model=appointment_schema.AppointmentOut)
def create_appointment(
    appointment_in: appointment_schema.AppointmentCreate,
    current_user: user_model.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_appointment = appointment_model.Appointment(
        patient_id=current_user.id,
        doctor_name=appointment_in.doctor_name,
        appointment_date=appointment_in.appointment_date,
        status="pending"
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    
    # We populate the patient name/phone for the output
    response = appointment_schema.AppointmentOut.from_orm(db_appointment)
    response.patient_name = current_user.name
    response.patient_phone = current_user.phone_number
    return response

@router.get("/me", response_model=List[appointment_schema.AppointmentOut])
def read_my_appointments(
    current_user: user_model.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    appointments = db.query(appointment_model.Appointment).filter(
        appointment_model.Appointment.patient_id == current_user.id
    ).all()
    
    results = []
    for app in appointments:
        res = appointment_schema.AppointmentOut.from_orm(app)
        res.patient_name = current_user.name
        res.patient_phone = current_user.phone_number
        results.append(res)
    return results

@router.get("/", response_model=List[appointment_schema.AppointmentOut])
def read_all_appointments(
    current_user: user_model.User = Depends(get_current_active_admin),
    db: Session = Depends(get_db)
):
    appointments = db.query(appointment_model.Appointment).all()
    results = []
    for app in appointments:
        res = appointment_schema.AppointmentOut.from_orm(app)
        patient = db.query(user_model.User).filter(user_model.User.id == app.patient_id).first()
        if patient:
            res.patient_name = patient.name
            res.patient_phone = patient.phone_number
        results.append(res)
    return results

@router.patch("/{appointment_id}", response_model=appointment_schema.AppointmentOut)
def update_appointment_status(
    appointment_id: int,
    appointment_update: appointment_schema.AppointmentUpdate,
    current_user: user_model.User = Depends(get_current_active_admin),
    db: Session = Depends(get_db)
):
    db_appointment = db.query(appointment_model.Appointment).filter(
        appointment_model.Appointment.id == appointment_id
    ).first()
    
    if not db_appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
        
    db_appointment.status = appointment_update.status
    db.commit()
    db.refresh(db_appointment)
    
    res = appointment_schema.AppointmentOut.from_orm(db_appointment)
    patient = db.query(user_model.User).filter(user_model.User.id == db_appointment.patient_id).first()
    if patient:
        res.patient_name = patient.name
        res.patient_phone = patient.phone_number
    
    # Here we would also trigger a notification to the patient (via Twilio service)
    return res
