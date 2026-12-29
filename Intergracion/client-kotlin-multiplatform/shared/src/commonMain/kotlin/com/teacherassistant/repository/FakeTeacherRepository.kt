package com.teacherassistant.repository

import com.teacherassistant.dto.AttendanceBatchRequest
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.dto.TaskDto

class FakeTeacherRepository : TeacherRepository {
    private val courses = mutableListOf(
        CourseDto(1, 1, "Matemáticas 5B", "5B", "Matemáticas", 5),
        CourseDto(2, 1, "Ciencias 9A", "9A", "Ciencias", 4)
    )
    private val students = mutableListOf(
        StudentDto(1, 1, 1, "Ana Pérez", "12345678", "ana@mail.com", "Luis Pérez", "3001234567"),
        StudentDto(2, 1, 1, "Carlos Gómez", "87654321", "carlos@mail.com", "Marta Gómez", "3009876543")
    )
    private val attendance = mutableListOf<AttendanceRecordDto>()
    private val materials = mutableListOf(
        MaterialDto(1, 1, "Guía de Matemáticas", "Ejercicios de fracciones", "https://ejemplo.com/guia", "Contenido de la guía", "2026-12-20"),
        MaterialDto(2, 1, "Lectura de Ciencias", "Capítulo 1", "https://ejemplo.com/lectura", null, "2026-12-21")
    )
    private val tasks = mutableListOf(
        TaskDto(1, 1, "Preparar examen", "2026-12-22", false),
        TaskDto(2, 1, "Revisar tareas", "2026-12-23", true)
    )

    override suspend fun getCourses(institutionId: Long): List<CourseDto> =
        courses.filter { it.institutionId == institutionId }

    override suspend fun createCourse(course: CourseDto): CourseDto {
        val new = course.copy(id = (courses.maxOfOrNull { it.id ?: 0L } ?: 0L) + 1)
        courses.add(new)
        return new
    }

    override suspend fun updateCourse(course: CourseDto): CourseDto {
        val idx = courses.indexOfFirst { it.id == course.id }
        if (idx >= 0) courses[idx] = course
        return course
    }

    override suspend fun deleteCourse(courseId: Long) {
        courses.removeAll { it.id == courseId }
    }

    override suspend fun getStudents(institutionId: Long, courseId: Long?): List<StudentDto> =
        students.filter { it.institutionId == institutionId && (courseId == null || it.courseId == courseId) }

    override suspend fun createStudent(student: StudentDto): StudentDto {
        val new = student.copy(id = (students.maxOfOrNull { it.id ?: 0L } ?: 0L) + 1)
        students.add(new)
        return new
    }

    override suspend fun updateStudent(student: StudentDto): StudentDto {
        val idx = students.indexOfFirst { it.id == student.id }
        if (idx >= 0) students[idx] = student
        return student
    }

    override suspend fun deleteStudent(studentId: Long) {
        students.removeAll { it.id == studentId }
    }

    override suspend fun getAttendance(courseId: Long, date: String): List<AttendanceRecordDto> =
        attendance.filter { it.courseId == courseId && it.date == date }

    override suspend fun saveAttendanceBatch(request: AttendanceBatchRequest): List<AttendanceRecordDto> {
        val saved = request.records.map { rec ->
            val existingIdx = attendance.indexOfFirst {
                it.studentId == rec.studentId && it.courseId == rec.courseId && it.date == rec.date
            }
            if (existingIdx >= 0) {
                attendance[existingIdx] = rec
                rec
            } else {
                val new = rec.copy(id = (attendance.maxOfOrNull { it.id ?: 0L } ?: 0L) + 1)
                attendance.add(new)
                new
            }
        }
        return saved
    }

    override suspend fun getAttendanceHistory(
        institutionId: Long,
        courseId: Long?,
        studentId: Long?
    ): List<AttendanceRecordDto> =
        attendance.filter {
            it.institutionId == institutionId &&
                    (courseId == null || it.courseId == courseId) &&
                    (studentId == null || it.studentId == studentId)
        }

    override suspend fun getMaterials(classroomId: Long): List<MaterialDto> =
        materials.filter { it.classroomId == classroomId }

    override suspend fun createMaterial(material: MaterialDto): MaterialDto {
        val new = material.copy(id = (materials.maxOfOrNull { it.id ?: 0L } ?: 0L) + 1)
        materials.add(new)
        return new
    }

    override suspend fun updateMaterial(material: MaterialDto): MaterialDto {
        val idx = materials.indexOfFirst { it.id == material.id }
        if (idx >= 0) materials[idx] = material
        return material
    }

    override suspend fun deleteMaterial(materialId: Long) {
        materials.removeAll { it.id == materialId }
    }

    override suspend fun getTasks(teacherId: Long): List<TaskDto> =
        tasks.filter { it.teacherId == teacherId }

    override suspend fun createTask(task: TaskDto): TaskDto {
        val new = task.copy(id = (tasks.maxOfOrNull { it.id ?: 0L } ?: 0L) + 1)
        tasks.add(new)
        return new
    }

    override suspend fun updateTask(task: TaskDto): TaskDto {
        val idx = tasks.indexOfFirst { it.id == task.id }
        if (idx >= 0) tasks[idx] = task
        return task
    }

    override suspend fun deleteTask(taskId: Long) {
        tasks.removeAll { it.id == taskId }
    }
}
