import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Annotated
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import Teacher


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)
    return f'scrypt${salt.hex()}${digest.hex()}'


def verify_password(password: str, encoded: str) -> bool:
    try:
        algorithm, salt, digest = encoded.split('$')
        if algorithm != 'scrypt':
            return False
        actual = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=16384, r=8, p=1)
        return hmac.compare_digest(actual, bytes.fromhex(digest))
    except (ValueError, TypeError):
        return False


def issue_token(teacher_id: int) -> str:
    now = datetime.now(timezone.utc)
    claims = {
        'sub': str(teacher_id),
        'iss': 'teachers',
        'iat': now,
        'exp': now + timedelta(minutes=settings().jwt_minutes),
    }
    return jwt.encode(claims, settings().jwt_secret, algorithm='HS256')


DB = Annotated[Session, Depends(get_db)]
bearer = HTTPBearer(auto_error=False)
CredentialsDep = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]


def current_teacher(db: DB, credentials: CredentialsDep) -> Teacher:
    error = HTTPException(
        401,
        'Credenciales inválidas o vencidas',
        headers={'WWW-Authenticate': 'Bearer'},
    )
    if credentials is None:
        raise error
    try:
        claims = jwt.decode(
            credentials.credentials,
            settings().jwt_secret,
            algorithms=['HS256'],
            issuer='teachers',
            options={'require': ['sub', 'iss', 'iat', 'exp']},
        )
        teacher = db.get(Teacher, int(claims['sub']))
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise error from None
    if not teacher or not teacher.active:
        raise error
    return teacher


CurrentTeacher = Annotated[Teacher, Depends(current_teacher)]
