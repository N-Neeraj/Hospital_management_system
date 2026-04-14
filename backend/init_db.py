from database import engine, SessionLocal
import models.user as user_model
from core.security import get_password_hash

def init_admin():
    db = SessionLocal()
    admin_email = "admin@example.com" # Should match frontend testing
    admin_user = db.query(user_model.User).filter(user_model.User.email_id == admin_email).first()
    
    if not admin_user:
        hashed_password = get_password_hash("admin123")
        db_admin = user_model.User(
            name="Super Admin",
            phone_number="+1234567890",
            email_id=admin_email,
            hashed_password=hashed_password,
            role="admin"
        )
        db.add(db_admin)
        db.commit()
        db.refresh(db_admin)
        print(f"Admin user created: {admin_email} / admin123")
    else:
        print("Admin user already exists.")
    
    db.close()

if __name__ == "__main__":
    print("Initializing Database with Admin User...")
    init_admin()
    print("Done!")
