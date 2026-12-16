package com.teacherassistant.repository

import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.StudentDto

class FakeTeacherRepository : TeacherRepository {
    private val courses = mutableListOf(
        CourseDto(1, 1, "Matemáticas 5B", "5B", "Matemáticas", 5),
        CourseDto(2, 1, "Ciencias 9A", "9A", "Ciencias", 4)
    )
    private val students = mutableListOf(
        StudentDto(1, 1, 1, "Ana Pérez", "12345678", "ana@mail.com", "Luis Pérez", "3001234567"),
        StudentDto(2, 1, 1, "Carlos Gómez", "87654321", "carlos@mail.com", "Marta Gómez", "3009876543")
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
}