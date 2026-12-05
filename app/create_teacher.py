import argparse
from getpass import getpass
from pydantic import TypeAdapter, EmailStr, ValidationError
from sqlalchemy import select
from app.database import SessionLocal
from app.models import Teacher
from app.security import hash_password


def main():
    parser = argparse.ArgumentParser(description='Crear profesor autorizado')
    parser.add_argument('--name', required=True)
    parser.add_argument('--email', required=True)
    args = parser.parse_args()
    name = args.name.strip()
    if not 1 <= len(name) <= 150:
        parser.error('Nombre inválido')
    try:
        email = TypeAdapter(EmailStr).validate_python(args.email).lower()
    except ValidationError:
        parser.error('Correo inválido')
    password = getpass('Contraseña (12 a 128 caracteres): ')
    if not 12 <= len(password) <= 128 or password != getpass('Confirma la contraseña: '):
        parser.error('Contraseña inválida o no coincide')
    with SessionLocal() as db:
        if db.scalar(select(Teacher).where(Teacher.email == email)):
            parser.error('El correo ya está registrado')
        db.add(Teacher(name=name, email=email, password_hash=hash_password(password)))
        db.commit()
    print('Profesor creado correctamente.')


if __name__ == '__main__':
    main()
