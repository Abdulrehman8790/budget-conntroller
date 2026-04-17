from fastapi import FastAPI, APIRouter, HTTPException
from pydantic import BaseModel, Field,EmailStr
from fastapi import  Request


from model.user import User
from argon2 import PasswordHasher

import jwt
import os
import httpx

router = APIRouter()
ph = PasswordHasher()



GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
JWT_SECRET = os.getenv("JWT_SECRET")
ALGORITHM = "HS256"

class GoogleAuthRequest(BaseModel):
    credential: str


class SignupPayload(BaseModel):
    username: str = Field(min_length=2, max_length=255)
    email: EmailStr
    password: str = Field(min_length=4, max_length=255)

class LoginPayload(BaseModel):
    email: EmailStr
    password: str = Field(max_length=255)




@router.post("/signup")
async def signup(data: SignupPayload):
    if await User.filter(email=data.email).first():
        raise HTTPException(400, "You are already signed up.")
    
    user = await User.create(
        username=data.username,  # ✅ FIXED: use `name`, not `username`
        email=data.email,
        password=ph.hash(data.password)
    )

    return {
        "success": True,
        "detail": "You are successfully registered.",
        "token": jwt.encode(
            {
                "id": user.id
            }, 
            os.environ.get("JWT_SECRET"), 
            algorithm="HS256"
        )
    }



@router.post("/login")
async def login(data: LoginPayload):
    user = await User.filter(email=data.email).first()

    if not user:
        raise HTTPException(400, "Invalid Email or password")
    
    try:
        ph.verify(user.password, data.password)
    except:
        raise HTTPException(400, "Invalid Email or password")
    
    return {
        "success": True,
        "token": jwt.encode(
            {
                "id": user.id
            }, 
            os.environ.get("JWT_SECRET"), 
            algorithm="HS256",
            
        )
    }