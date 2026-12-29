from datetime import date, datetime
from typing import Annotated, Literal
from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    StringConstraints,
    field_validator,
    model_validator,
)

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Document = Annotated[str, StringConstraints(strip_whitespace=True, max_length=40)]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Login(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TeacherOut(ORM):
    id: int
    name: str
    email: EmailStr


class LoginOut(BaseModel):
    access_token: str
    token_type: str = 'bearer'
    teacher: TeacherOut


class StudentIn(BaseModel):
    first_name: Name
    last_name: Name
    email: EmailStr
    document_number: Document | None = None

    @field_validator('document_number')
    @classmethod
    def empty_document(cls, value):
        return value or None


class StudentOut(StudentIn, ORM):
    id: int
    created_at: datetime


class ClassroomIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
    grade: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
    description: str | None = Field(default=None, max_length=2000)


class ClassroomOut(ClassroomIn, ORM):
    id: int
    active: bool


class AttendanceEntry(BaseModel):
    student_id: int = Field(gt=0)
    status: Literal['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']
    notes: str | None = Field(default=None, max_length=500)


class AttendanceIn(BaseModel):
    day: date
    entries: list[AttendanceEntry] = Field(min_length=1, max_length=200)

    @model_validator(mode='after')
    def unique_students(self):
        if len({item.student_id for item in self.entries}) != len(self.entries):
            raise ValueError('Estudiantes duplicados en la solicitud')
        return self


class AttendanceOut(AttendanceEntry, ORM):
    id: int
    classroom_id: int
    day: date


class AttendanceReportItemOut(BaseModel):
    student_id: int
    student_name: str
    email: EmailStr
    PRESENT: int
    ABSENT: int
    LATE: int
    EXCUSED: int
    total: int
    attendance_rate: int


class AttendanceReportOut(BaseModel):
    classroom_id: int
    classroom_name: str
    from_date: date | None = None
    to_date: date | None = None
    total_records: int
    items: list[AttendanceReportItemOut]


class MaterialIn(BaseModel):
    title: Title
    description: str | None = Field(default=None, max_length=2000)
    url: HttpUrl | None = None
    content: str | None = Field(default=None, max_length=20000)

    @model_validator(mode='after')
    def content_or_url(self):
        if not self.url and not (self.content or '').strip():
            raise ValueError('Agrega contenido o un enlace')
        return self


class MaterialOut(MaterialIn, ORM):
    id: int
    classroom_id: int
    created_at: datetime


class TaskIn(BaseModel):
    title: Title
    due_date: date | None = None
    completed: bool = False


class TaskOut(TaskIn, ORM):
    id: int


class Dashboard(BaseModel):
    teacher_name: str
    classes: int
    students: int
    pending: int


class AIRequest(BaseModel):
    # Solo temas académicos ficticios: no enviar información personal.
    topic: Title
    grade: Name
    minutes: int = Field(ge=15, le=180)


class AIResponse(BaseModel):
    content: str
    requires_review: bool = True
