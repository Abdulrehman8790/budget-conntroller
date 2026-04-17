from typing import Annotated
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from model.user import User
import jwt
import os

# ─── Bearer Auth Setup ──────────────────────────────────────────────
security = HTTPBearer(auto_error=False) 

# ─── Authenticated User ──────────────────────────────────────────────
async def get_current_user(
    header: Annotated[HTTPAuthorizationCredentials, Depends(security)]
):
    if header is None or not header.credentials:
        raise HTTPException(status_code=401, detail="Not Authorized")

    token = header.credentials

    try:
        decoded_token = jwt.decode(
            token, os.environ.get("JWT_SECRET"), algorithms=["HS256"]
        )
        userId = decoded_token.get("id")
        print(userId)
        user = await User.filter(id=userId).first()
        if not user:
            raise HTTPException(status_code=401, detail="Not Authorized")
        return user
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

CurrentUser = Annotated[User, Depends(get_current_user)]
