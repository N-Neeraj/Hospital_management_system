from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
import datetime

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"))
    doctor_name = Column(String, index=True)
    appointment_date = Column(DateTime)
    status = Column(String, default="pending") # "pending", "confirmed", "cancelled"

    patient = relationship("User", backref="appointments")
