STUDENT = {'first_name': 'Juan', 'last_name': 'Pérez', 'email': 'juan@example.com', 'document_number': None}
CLASS = {'name': 'Ciencias', 'grade': 'Quinto'}


def create_student(client, headers):
    r = client.post('/api/students', headers=headers, json=STUDENT)
    assert r.status_code == 201, r.text
    return r.json()['id']


def create_class(client, headers):
    r = client.post('/api/classrooms', headers=headers, json=CLASS)
    assert r.status_code == 201, r.text
    return r.json()['id']


def test_health(client):
    assert client.get('/api/health').json() == {'status': 'UP'}


def test_authentication(client, auth):
    assert client.get('/api/students').status_code == 401
    assert client.post('/api/auth/login', json={'email': 'uno@example.com', 'password': 'wrong'}).status_code == 401
    assert client.get('/api/auth/me', headers=auth()).json()['name'] == 'Profesor Uno'
    assert client.get('/api/students', headers={'Authorization':'Bearer invalid'}).status_code == 401


def test_create_search_update_delete_student(client, auth):
    h = auth(); student_id = create_student(client, h)
    assert client.get('/api/students?search=juan', headers=h).json()[0]['id'] == student_id
    assert client.get('/api/students?search=juan%20p%C3%A9rez', headers=h).json()[0]['id'] == student_id
    assert client.get('/api/students?search=absent', headers=h).json() == []
    assert client.put(f'/api/students/{student_id}', headers=h, json={**STUDENT, 'first_name':'Carlos'}).json()['first_name'] == 'Carlos'
    assert client.delete(f'/api/students/{student_id}', headers=h).status_code == 204
    assert client.get(f'/api/students/{student_id}', headers=h).status_code == 404


def test_validation_and_duplicate(client, auth):
    h = auth(); create_student(client, h)
    assert client.post('/api/students', headers=h, json=STUDENT).status_code == 409
    assert client.post('/api/students', headers=h, json={**STUDENT, 'email':'bad'}).status_code == 422
    assert client.post('/api/students', headers=h, json={**STUDENT, 'first_name':'   '}).status_code == 422


def test_teacher_isolation(client, auth):
    h = auth(); other = auth('dos@example.com', 'Password-test-2')
    sid = create_student(client,h); cid = create_class(client,h)
    assert client.get('/api/students', headers=other).json() == []
    assert client.get(f'/api/students/{sid}', headers=other).status_code == 404
    assert client.get(f'/api/classrooms/{cid}/students', headers=other).status_code == 404
    own_class = create_class(client,other)
    assert client.put(f'/api/classrooms/{own_class}/students/{sid}', headers=other).status_code == 404


def test_dashboard_tasks_and_archive(client, auth):
    h = auth(); create_student(client,h); cid = create_class(client,h)
    task = client.post('/api/tasks', headers=h, json={'title':'Revisar trabajos'}).json()
    data = client.get('/api/dashboard', headers=h).json()
    assert (data['classes'],data['students'],data['pending']) == (1,1,1)
    assert client.put(f"/api/tasks/{task['id']}",headers=h,json={'title':'Revisar trabajos','completed':True}).status_code == 200
    assert client.delete(f'/api/classrooms/{cid}', headers=h).status_code == 204
    data = client.get('/api/dashboard', headers=h).json()
    assert (data['classes'],data['pending']) == (0,0)


def test_attendance_create_and_update(client, auth):
    h = auth(); sid = create_student(client,h); cid = create_class(client,h)
    path=f'/api/classrooms/{cid}/attendance'
    body={'day':'2026-12-03','entries':[{'student_id':sid,'status':'PRESENT'}]}
    assert client.put(path,headers=h,json=body).status_code == 422
    assert client.put(f'/api/classrooms/{cid}/students/{sid}',headers=h).status_code == 204
    assert len(client.get(f'/api/classrooms/{cid}/students',headers=h).json()) == 1
    assert client.put(path,headers=h,json=body).status_code == 200
    body['entries'][0]['status']='LATE'
    assert client.put(path,headers=h,json=body).status_code == 200
    result=client.get(path+'?day=2026-12-03',headers=h).json()
    assert len(result)==1 and result[0]['status']=='LATE'
    body['entries'].append(body['entries'][0])
    assert client.put(path,headers=h,json=body).status_code == 422


def test_materials(client, auth):
    h=auth(); cid=create_class(client,h); path=f'/api/classrooms/{cid}/materials'
    assert client.post(path,headers=h,json={'title':'Sin contenido'}).status_code == 422
    r=client.post(path,headers=h,json={'title':'Guía','url':'https://example.com/guide'})
    assert r.status_code==201,r.text
    mid=r.json()['id']
    assert len(client.get(path,headers=h).json())==1
    assert client.put(f'{path}/{mid}',headers=h,json={'title':'Guía','content':'Texto'}).status_code==200
    assert client.delete(f'{path}/{mid}',headers=h).status_code==204


def test_ai_disabled(client,auth):
    assert client.post('/api/ai/materials',headers=auth(),json={'topic':'Planetas','grade':'Quinto','minutes':60}).status_code==503


def test_validation_does_not_echo_password(client):
    r=client.post('/api/auth/login',json={'email':'uno@example.com','password':'secret-'*30})
    assert r.status_code==422 and 'secret-' not in r.text


def test_ai_with_mock_provider(client,auth,monkeypatch):
    from app.config import settings
    from app.services import ai
    import httpx
    cfg=settings()
    monkeypatch.setattr(cfg,'openai_enabled',True)
    monkeypatch.setattr(cfg,'openai_api_key','fake-test-key')
    monkeypatch.setattr(cfg,'openai_model','fake-model')
    def fake_post(url, **kwargs):
        assert kwargs['json']['store'] is False
        assert 'Planetas' in kwargs['json']['input']
        return httpx.Response(200,request=httpx.Request('POST',url),json={'status':'completed','output':[{'type':'message','content':[{'type':'output_text','text':'Guía de ejemplo'}]}]})
    monkeypatch.setattr(ai.httpx,'post',fake_post)
    r=client.post('/api/ai/materials',headers=auth(),json={'topic':'Planetas','grade':'Quinto','minutes':60})
    assert r.status_code==200 and r.json()=={'content':'Guía de ejemplo','requires_review':True}


def test_duplicate_document_and_optional_blank(client,auth):
    h=auth()
    r=client.post('/api/students',headers=h,json={**STUDENT,'document_number':'012345'})
    assert r.status_code==201 and r.json()['document_number']=='012345'
    assert client.post('/api/students',headers=h,json={**STUDENT,'email':'other@example.com','document_number':'012345'}).status_code==409
    r=client.post('/api/students',headers=h,json={**STUDENT,'email':'third@example.com','document_number':' '})
    assert r.status_code==201 and r.json()['document_number'] is None
