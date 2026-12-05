# Modelo de datos Teachers

```mermaid
erDiagram
    TEACHERS ||--o{ STUDENTS : registra
    TEACHERS ||--o{ CLASSROOMS : administra
    TEACHERS ||--o{ TASKS : organiza
    CLASSROOMS ||--o{ ENROLLMENTS : tiene
    STUDENTS ||--o{ ENROLLMENTS : pertenece
    CLASSROOMS ||--o{ ATTENDANCE : registra
    STUDENTS ||--o{ ATTENDANCE : recibe
    CLASSROOMS ||--o{ MATERIALS : contiene
```

El profesor propietario es la frontera de autorización; las inscripciones y asistencia se validan contra la clase propia. El documento se guarda como texto opcional. Las clases archivadas permanecen disponibles para consultar su historial.
