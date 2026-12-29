import httpx
from app.config import settings
from app.services import ai

STUDENT = {
    'first_name': 'Juan',
    'last_name': 'Pérez',
    'email': 'juan@example.com',
    'document_number': None,
}
CLASS = {'name': 'Ciencias', 'grade': 'Quinto'}


def create_student(client, headers, payload=None):
    data = payload if payload is not None else STUDENT
    response = client.post('/api/students', headers=headers, json=data)
    assert response.status_code == 201, response.text
    return response.json()['id']


def create_class(client, headers):
    response = client.post('/api/classrooms', headers=headers, json=CLASS)
    assert response.status_code == 201, response.text
    return response.json()['id']


def test_health(client):
    assert client.get('/api/health').json() == {'status': 'UP'}


def test_authentication(client, auth):
    assert client.get('/api/students').status_code == 401
    bad_login = {'email': 'uno@example.com', 'password': 'wrong'}
    assert client.post('/api/auth/login', json=bad_login).status_code == 401
    assert client.get('/api/auth/me', headers=auth()).json()['name'] == 'Profesor Uno'
    invalid = {'Authorization': 'Bearer invalid'}
    assert client.get('/api/students', headers=invalid).status_code == 401


def test_create_search_update_delete_student(client, auth):
    headers = auth()
    student_id = create_student(client, headers)
    assert client.get('/api/students?search=juan', headers=headers).json()[0]['id'] == student_id
    full_search = '/api/students?search=juan%20p%C3%A9rez'
    assert client.get(full_search, headers=headers).json()[0]['id'] == student_id
    assert client.get('/api/students?search=absent', headers=headers).json() == []
    updated = client.put(
        f'/api/students/{student_id}',
        headers=headers,
        json={**STUDENT, 'first_name': 'Carlos'},
    )
    assert updated.json()['first_name'] == 'Carlos'
    assert client.delete(f'/api/students/{student_id}', headers=headers).status_code == 204
    assert client.get(f'/api/students/{student_id}', headers=headers).status_code == 404


def test_validation_and_duplicate(client, auth):
    headers = auth()
    create_student(client, headers)
    assert client.post('/api/students', headers=headers, json=STUDENT).status_code == 409
    bad_email = {**STUDENT, 'email': 'bad'}
    assert client.post('/api/students', headers=headers, json=bad_email).status_code == 422
    blank_name = {**STUDENT, 'first_name': '   '}
    assert client.post('/api/students', headers=headers, json=blank_name).status_code == 422


def test_teacher_isolation(client, auth):
    headers = auth()
    other = auth('dos@example.com', 'Password-test-2')
    sid = create_student(client, headers)
    cid = create_class(client, headers)
    assert client.get('/api/students', headers=other).json() == []
    assert client.get(f'/api/students/{sid}', headers=other).status_code == 404
    assert client.get(f'/api/classrooms/{cid}/students', headers=other).status_code == 404
    own_class = create_class(client, other)
    enroll_url = f'/api/classrooms/{own_class}/students/{sid}'
    assert client.put(enroll_url, headers=other).status_code == 404


def test_dashboard_tasks_and_archive(client, auth):
    headers = auth()
    create_student(client, headers)
    cid = create_class(client, headers)
    task = client.post('/api/tasks', headers=headers, json={'title': 'Revisar trabajos'}).json()
    data = client.get('/api/dashboard', headers=headers).json()
    assert (data['classes'], data['students'], data['pending']) == (1, 1, 1)
    updated_task = client.put(
        f"/api/tasks/{task['id']}",
        headers=headers,
        json={'title': 'Revisar trabajos', 'completed': True},
    )
    assert updated_task.status_code == 200
    assert client.delete(f'/api/classrooms/{cid}', headers=headers).status_code == 204
    data = client.get('/api/dashboard', headers=headers).json()
    assert (data['classes'], data['pending']) == (0, 0)


def test_attendance_create_and_update(client, auth):
    headers = auth()
    sid = create_student(client, headers)
    cid = create_class(client, headers)
    path = f'/api/classrooms/{cid}/attendance'
    body = {'day': '2026-12-03', 'entries': [{'student_id': sid, 'status': 'PRESENT'}]}
    assert client.put(path, headers=headers, json=body).status_code == 422
    assert client.put(f'/api/classrooms/{cid}/students/{sid}', headers=headers).status_code == 204
    assert len(client.get(f'/api/classrooms/{cid}/students', headers=headers).json()) == 1
    assert client.put(path, headers=headers, json=body).status_code == 200
    body['entries'][0]['status'] = 'LATE'
    assert client.put(path, headers=headers, json=body).status_code == 200
    result = client.get(path + '?day=2026-12-03', headers=headers).json()
    assert len(result) == 1 and result[0]['status'] == 'LATE'
    body['entries'].append(body['entries'][0])
    assert client.put(path, headers=headers, json=body).status_code == 422


def test_attendance_report_json_and_csv(client, auth):
    headers = auth()
    other = auth('dos@example.com', 'Password-test-2')
    cid = create_class(client, headers)
    sid1 = create_student(client, headers)
    sid2 = create_student(
        client,
        headers,
        {
            'first_name': '=Mateo',
            'last_name': 'Gómez',
            'email': 'mateo@example.com',
            'document_number': '102',
        },
    )
    client.put(f'/api/classrooms/{cid}/students/{sid1}', headers=headers)
    client.put(f'/api/classrooms/{cid}/students/{sid2}', headers=headers)
    att_path = f'/api/classrooms/{cid}/attendance'
    client.put(
        att_path,
        headers=headers,
        json={
            'day': '2026-12-10',
            'entries': [
                {'student_id': sid1, 'status': 'PRESENT'},
                {'student_id': sid2, 'status': 'PRESENT'},
            ],
        },
    )
    client.put(
        att_path,
        headers=headers,
        json={
            'day': '2026-12-15',
            'entries': [
                {'student_id': sid1, 'status': 'LATE'},
                {'student_id': sid2, 'status': 'ABSENT'},
            ],
        },
    )
    query = '?from_date=2026-12-12&to_date=2026-12-20'
    report_url = f'/api/classrooms/{cid}/reports/attendance'
    csv_url = f'/api/classrooms/{cid}/reports/attendance/csv'

    report = client.get(report_url + query, headers=headers)
    assert report.status_code == 200
    payload = report.json()
    assert payload['total_records'] == 2
    by_id = {item['student_id']: item for item in payload['items']}
    assert by_id[sid1]['LATE'] == 1 and by_id[sid1]['attendance_rate'] == 100
    assert by_id[sid2]['ABSENT'] == 1 and by_id[sid2]['attendance_rate'] == 0

    csv_response = client.get(csv_url + query, headers=headers)
    assert csv_response.status_code == 200
    assert csv_response.headers['content-type'].startswith('text/csv')
    csv_text = csv_response.content.decode('utf-8-sig')
    assert 'Estudiante,Correo,PRESENT,ABSENT,LATE,EXCUSED,Total,% Asistencia' in csv_text
    assert "'=Mateo Gómez,mateo@example.com,0,1,0,0,1,0%" in csv_text

    bad_range = '?from_date=2026-12-20&to_date=2026-12-10'
    assert client.get(report_url + bad_range, headers=headers).status_code == 422
    assert client.get(report_url, headers=other).status_code == 404
    assert client.get(csv_url, headers=other).status_code == 404


def test_materials(client, auth):
    headers = auth()
    cid = create_class(client, headers)
    path = f'/api/classrooms/{cid}/materials'
    assert client.post(path, headers=headers, json={'title': 'Sin contenido'}).status_code == 422
    payload = {'title': 'Guía', 'url': 'https://example.com/guide'}
    created = client.post(path, headers=headers, json=payload)
    assert created.status_code == 201, created.text
    mid = created.json()['id']
    assert len(client.get(path, headers=headers).json()) == 1
    updated = client.put(
        f'{path}/{mid}',
        headers=headers,
        json={'title': 'Guía', 'content': 'Texto'},
    )
    assert updated.status_code == 200
    assert client.delete(f'{path}/{mid}', headers=headers).status_code == 204


def test_ai_disabled(client, auth):
    payload = {'topic': 'Planetas', 'grade': 'Quinto', 'minutes': 60}
    assert client.post('/api/ai/materials', headers=auth(), json=payload).status_code == 503


def test_validation_does_not_echo_password(client):
    payload = {'email': 'uno@example.com', 'password': 'secret-' * 30}
    response = client.post('/api/auth/login', json=payload)
    assert response.status_code == 422 and 'secret-' not in response.text


def test_ai_with_mock_provider(client, auth, monkeypatch):
    cfg = settings()
    monkeypatch.setattr(cfg, 'openai_enabled', True)
    monkeypatch.setattr(cfg, 'openai_api_key', 'fake-test-key')
    monkeypatch.setattr(cfg, 'openai_model', 'fake-model')

    def fake_post(url, **kwargs):
        assert kwargs['json']['store'] is False
        assert 'Planetas' in kwargs['json']['input']
        body = {
            'status': 'completed',
            'output': [
                {
                    'type': 'message',
                    'content': [{'type': 'output_text', 'text': 'Guía de ejemplo'}],
                }
            ],
        }
        return httpx.Response(200, request=httpx.Request('POST', url), json=body)

    monkeypatch.setattr(ai.httpx, 'post', fake_post)
    payload = {'topic': 'Planetas', 'grade': 'Quinto', 'minutes': 60}
    response = client.post('/api/ai/materials', headers=auth(), json=payload)
    assert response.status_code == 200
    assert response.json() == {'content': 'Guía de ejemplo', 'requires_review': True}


def test_duplicate_document_and_optional_blank(client, auth):
    headers = auth()
    first = client.post(
        '/api/students',
        headers=headers,
        json={**STUDENT, 'document_number': '012345'},
    )
    assert first.status_code == 201 and first.json()['document_number'] == '012345'
    duplicate = client.post(
        '/api/students',
        headers=headers,
        json={**STUDENT, 'email': 'other@example.com', 'document_number': '012345'},
    )
    assert duplicate.status_code == 409
    blank = client.post(
        '/api/students',
        headers=headers,
        json={**STUDENT, 'email': 'third@example.com', 'document_number': ' '},
    )
    assert blank.status_code == 201 and blank.json()['document_number'] is None


def test_classroom_crud_archive_and_unenroll(client, auth):
    headers = auth()
    cid = create_class(client, headers)
    sid = create_student(client, headers)

    assert len(client.get('/api/classrooms', headers=headers).json()) == 1
    assert client.get(f'/api/classrooms/{cid}', headers=headers).json()['name'] == 'Ciencias'

    updated = client.put(
        f'/api/classrooms/{cid}',
        headers=headers,
        json={'name': 'Física', 'grade': 'Sexto', 'description': 'Laboratorio semanal'},
    )
    assert updated.status_code == 200
    assert updated.json()['name'] == 'Física'

    enroll_url = f'/api/classrooms/{cid}/students/{sid}'
    assert client.put(enroll_url, headers=headers).status_code == 204
    assert len(client.get(f'/api/classrooms/{cid}/students', headers=headers).json()) == 1
    assert client.delete(enroll_url, headers=headers).status_code == 204
    assert client.get(f'/api/classrooms/{cid}/students', headers=headers).json() == []

    assert client.delete(f'/api/classrooms/{cid}', headers=headers).status_code == 204
    assert client.get('/api/classrooms', headers=headers).json() == []
    archived = client.get('/api/classrooms?include_archived=true', headers=headers).json()
    assert len(archived) == 1 and archived[0]['active'] is False

    conflict = client.put(
        f'/api/classrooms/{cid}',
        headers=headers,
        json={'name': 'Reactivar', 'grade': 'Sexto'},
    )
    assert conflict.status_code == 409


def test_attendance_all_statuses_and_invalid_status(client, auth):
    headers = auth()
    cid = create_class(client, headers)
    sid1 = create_student(client, headers)
    sid2 = create_student(
        client,
        headers,
        {
            'first_name': 'Lucía',
            'last_name': 'Mendoza',
            'email': 'lucia@example.com',
            'document_number': '202',
        },
    )
    client.put(f'/api/classrooms/{cid}/students/{sid1}', headers=headers)
    client.put(f'/api/classrooms/{cid}/students/{sid2}', headers=headers)

    att_url = f'/api/classrooms/{cid}/attendance'
    day1 = {
        'day': '2026-12-01',
        'entries': [
            {'student_id': sid1, 'status': 'PRESENT'},
            {'student_id': sid2, 'status': 'ABSENT', 'notes': 'Sin excusa'},
        ],
    }
    day2 = {
        'day': '2026-12-02',
        'entries': [
            {'student_id': sid1, 'status': 'LATE'},
            {'student_id': sid2, 'status': 'EXCUSED', 'notes': 'Cita médica'},
        ],
    }
    assert client.put(att_url, headers=headers, json=day1).status_code == 200
    assert client.put(att_url, headers=headers, json=day2).status_code == 200
    assert len(client.get(att_url, headers=headers).json()) == 4
    assert len(client.get(att_url + '?day=2026-12-01', headers=headers).json()) == 2

    invalid = {
        'day': '2026-12-03',
        'entries': [{'student_id': sid1, 'status': 'INVALID'}],
    }
    assert client.put(att_url, headers=headers, json=invalid).status_code == 422


def test_materials_dangerous_url_blocked_and_404(client, auth):
    headers = auth()
    cid = create_class(client, headers)
    base_url = f'/api/classrooms/{cid}/materials'

    xss_payload = {'title': 'Enlace malicioso', 'url': 'javascript:alert(1)'}
    assert client.post(base_url, headers=headers, json=xss_payload).status_code == 422

    missing = f'{base_url}/9999'
    missing_body = {'title': 'X', 'content': 'Y'}
    assert client.put(missing, headers=headers, json=missing_body).status_code == 404
    assert client.delete(missing, headers=headers).status_code == 404


def test_tasks_filter_and_delete(client, auth):
    headers = auth()
    t1 = client.post(
        '/api/tasks',
        headers=headers,
        json={'title': 'Pendiente', 'completed': False},
    ).json()
    t2 = client.post(
        '/api/tasks',
        headers=headers,
        json={'title': 'Terminada', 'completed': True},
    ).json()

    assert len(client.get('/api/tasks', headers=headers).json()) == 2
    pending = client.get('/api/tasks?completed=false', headers=headers).json()
    done = client.get('/api/tasks?completed=true', headers=headers).json()
    assert [item['id'] for item in pending] == [t1['id']]
    assert [item['id'] for item in done] == [t2['id']]

    assert client.delete(f"/api/tasks/{t1['id']}", headers=headers).status_code == 204
    assert client.delete(f"/api/tasks/{t1['id']}", headers=headers).status_code == 404


def test_iso27001_cross_teacher_isolation_all_modules(client, auth):
    login_resp = client.post(
        '/api/auth/login',
        json={'email': 'uno@example.com', 'password': 'Password-test-1'},
    )
    assert 'password_hash' not in login_resp.text
    headers = {'Authorization': 'Bearer ' + login_resp.json()['access_token']}
    assert 'password_hash' not in client.get('/api/auth/me', headers=headers).text

    other = auth('dos@example.com', 'Password-test-2')
    cid = create_class(client, headers)
    sid = create_student(client, headers)
    client.put(f'/api/classrooms/{cid}/students/{sid}', headers=headers)
    mat = client.post(
        f'/api/classrooms/{cid}/materials',
        headers=headers,
        json={'title': 'Privado', 'content': 'Solo docente 1'},
    ).json()
    task = client.post('/api/tasks', headers=headers, json={'title': 'Privada'}).json()

    assert client.get(f'/api/classrooms/{cid}', headers=other).status_code == 404
    cls_body = {'name': 'Intruso', 'grade': 'Primero'}
    assert client.put(f'/api/classrooms/{cid}', headers=other, json=cls_body).status_code == 404
    assert client.delete(f'/api/classrooms/{cid}', headers=other).status_code == 404

    att_url = f'/api/classrooms/{cid}/attendance'
    att_body = {'day': '2026-12-01', 'entries': [{'student_id': sid, 'status': 'ABSENT'}]}
    assert client.get(att_url, headers=other).status_code == 404
    assert client.put(att_url, headers=other, json=att_body).status_code == 404

    mat_url = f'/api/classrooms/{cid}/materials'
    mat_body = {'title': 'Intruso', 'content': 'No permitido'}
    assert client.get(mat_url, headers=other).status_code == 404
    assert client.post(mat_url, headers=other, json=mat_body).status_code == 404
    assert client.put(f"{mat_url}/{mat['id']}", headers=other, json=mat_body).status_code == 404
    assert client.delete(f"{mat_url}/{mat['id']}", headers=other).status_code == 404

    task_body = {'title': 'Alterada', 'completed': True}
    assert client.put(f"/api/tasks/{task['id']}", headers=other, json=task_body).status_code == 404
    assert client.delete(f"/api/tasks/{task['id']}", headers=other).status_code == 404


def test_security_and_error_paths(client, auth, monkeypatch):
    from sqlalchemy.exc import SQLAlchemyError
    from app.database import get_db
    from app.main import app
    from app.security import verify_password

    assert verify_password('abc', 'bcrypt$bad$hash') is False
    assert verify_password('abc', 'malformed') is False

    cfg = settings()
    monkeypatch.setattr(cfg, 'openai_enabled', True)
    monkeypatch.setattr(cfg, 'openai_api_key', 'fake-key')
    monkeypatch.setattr(cfg, 'openai_model', 'fake-model')
    payload = {'topic': 'Volcanes', 'grade': 'Cuarto', 'minutes': 45}

    def incomplete_post(url, **kwargs):
        return httpx.Response(200, request=httpx.Request('POST', url), json={'status': 'failed'})

    monkeypatch.setattr(ai.httpx, 'post', incomplete_post)
    assert client.post('/api/ai/materials', headers=auth(), json=payload).status_code == 502

    def empty_post(url, **kwargs):
        data = {'status': 'completed', 'output': []}
        return httpx.Response(200, request=httpx.Request('POST', url), json=data)

    monkeypatch.setattr(ai.httpx, 'post', empty_post)
    assert client.post('/api/ai/materials', headers=auth(), json=payload).status_code == 502

    def failing_post(url, **kwargs):
        raise httpx.ConnectError('network down')

    monkeypatch.setattr(ai.httpx, 'post', failing_post)
    assert client.post('/api/ai/materials', headers=auth(), json=payload).status_code == 502

    class BrokenDB:
        def execute(self, *args, **kwargs):
            raise SQLAlchemyError('db down')

    def override_get_db():
        yield BrokenDB()

    app.dependency_overrides[get_db] = override_get_db
    try:
        assert client.get('/api/health').status_code == 503
    finally:
        app.dependency_overrides.clear()
