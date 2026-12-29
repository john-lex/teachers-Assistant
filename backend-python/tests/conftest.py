import os
import tempfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Nunca utilizar la base de datos del desarrollador en estas pruebas.
tmp = tempfile.TemporaryDirectory()
os.environ['DATABASE_URL'] = 'sqlite:///' + str(Path(tmp.name) / 'test.db')
os.environ['JWT_SECRET'] = 'test-only-secret-with-more-than-32-characters'
os.environ['OPENAI_ENABLED'] = 'false'

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import Teacher  # noqa: E402
from app.security import hash_password  # noqa: E402


@pytest.fixture(autouse=True, scope='session')
def cleanup_test_db():
    yield
    engine.dispose()
    tmp.cleanup()


@pytest.fixture()
def client():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        db.add_all([
            Teacher(
                name='Profesor Uno',
                email='uno@example.com',
                password_hash=hash_password('Password-test-1'),
            ),
            Teacher(
                name='Profesor Dos',
                email='dos@example.com',
                password_hash=hash_password('Password-test-2'),
            ),
        ])
        db.commit()
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def auth(client):
    def login(email='uno@example.com', password='Password-test-1'):
        result = client.post('/api/auth/login', json={'email': email, 'password': password})
        assert result.status_code == 200
        return {'Authorization': 'Bearer ' + result.json()['access_token']}

    return login
