from pydantic import BaseModel, constr

class UserBase(BaseModel):
    name: str
    phone_number: str | None = None
    email_id: str

class UserCreate(UserBase):
    password: str
    role: str = "user"

class UserOut(UserBase):
    id: int
    role: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email_id: str | None = None
