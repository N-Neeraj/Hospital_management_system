from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from core.config import settings
from nutrition_api import router as nutrition_router

# Import models to ensure they are registered with SQLAlchemy
import models.user
import models.appointment

# Import routers
#  from api import auth, appointments, webhook, ai
from api import auth

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router) 
app.include_router(nutrition_router)

# , prefix="/auth", tags=["auth"])
# app.include_router(appointments.router, prefix="/appointments", tags=["appointments"])
# app.include_router(webhook.router, prefix="/webhook", tags=["webhook"])
# app.include_router(ai.router, prefix="/ai", tags=["ai"])

@app.get("/")
def read_root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API"}
