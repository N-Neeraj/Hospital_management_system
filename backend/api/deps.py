from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from core.config import settings
from database import get_db
import models.user as user_model
import schemas.user as user_schema

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

def get_current_user(db: Session = Depends(get_db), token: str = Depends(oauth2_scheme)) -> user_model.User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email_id: str = payload.get("sub")
        if email_id is None:
            raise credentials_exception
        token_data = user_schema.TokenData(email_id=email_id)
    except JWTError:
        raise credentials_exception
        
    user = db.query(user_model.User).filter(user_model.User.email_id == token_data.email_id).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_active_admin(current_user: user_model.User = Depends(get_current_user)) -> user_model.User:
    if current_user.role != "admin":
        raise HTTPException(status_code=400, detail="The user doesn't have enough privileges")
    return current_user
