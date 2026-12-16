package com.teacherassistant.repository

import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.StudentDto

interface TeacherRepository {
    suspend fun getCourses(institutionId: Long): List<CourseDto>
    suspend fun createCourse(course: CourseDto): CourseDto
    suspend fun updateCourse(course: CourseDto): CourseDto
    suspend fun deleteCourse(courseId: Long)

    suspend fun getStudents(institutionId: Long, courseId: Long? = null): List<StudentDto>
    suspend fun createStudent(student: StudentDto): StudentDto
    suspend fun updateStudent(student: StudentDto): StudentDto
    suspend fun deleteStudent(studentId: Long)
}