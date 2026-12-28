package com.teacherassistant.repository

import com.teacherassistant.dto.AttendanceBatchRequest
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.dto.TaskDto
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.*
import io.ktor.http.ContentType
import io.ktor.http.contentType

class KtorTeacherRepository(
    private val client: HttpClient,
    private val baseUrl: String = "http://10.0.2.2:8000/api/v1"
) : TeacherRepository {

    override suspend fun getCourses(institutionId: Long): List<CourseDto> =
        client.get("$baseUrl/courses") {
            parameter("institutionId", institutionId)
        }.body()

    override suspend fun createCourse(course: CourseDto): CourseDto =
        client.post("$baseUrl/courses") {
            contentType(ContentType.Application.Json)
            setBody(course)
        }.body()

    override suspend fun updateCourse(course: CourseDto): CourseDto =
        client.put("$baseUrl/courses/${course.id}") {
            contentType(ContentType.Application.Json)
            setBody(course)
        }.body()

    override suspend fun deleteCourse(courseId: Long) {
        client.delete("$baseUrl/courses/$courseId")
    }

    override suspend fun getStudents(institutionId: Long, courseId: Long?): List<StudentDto> =
        client.get("$baseUrl/students") {
            parameter("institutionId", institutionId)
            if (courseId != null) parameter("courseId", courseId)
        }.body()

    override suspend fun createStudent(student: StudentDto): StudentDto =
        client.post("$baseUrl/students") {
            contentType(ContentType.Application.Json)
            setBody(student)
        }.body()

    override suspend fun updateStudent(student: StudentDto): StudentDto =
        client.put("$baseUrl/students/${student.id}") {
            contentType(ContentType.Application.Json)
            setBody(student)
        }.body()

    override suspend fun deleteStudent(studentId: Long) {
        client.delete("$baseUrl/students/$studentId")
    }

    override suspend fun getAttendance(courseId: Long, date: String): List<AttendanceRecordDto> =
        client.get("$baseUrl/attendance") {
            parameter("courseId", courseId)
            parameter("date", date)
        }.body()

    override suspend fun saveAttendanceBatch(request: AttendanceBatchRequest): List<AttendanceRecordDto> =
        client.post("$baseUrl/attendance/batch") {
            contentType(ContentType.Application.Json)
            setBody(request)
        }.body()

    override suspend fun getAttendanceHistory(
        institutionId: Long,
        courseId: Long?,
        studentId: Long?
    ): List<AttendanceRecordDto> =
        client.get("$baseUrl/attendance/history") {
            parameter("institutionId", institutionId)
            if (courseId != null) parameter("courseId", courseId)
            if (studentId != null) parameter("studentId", studentId)
        }.body()

    override suspend fun getMaterials(classroomId: Long): List<MaterialDto> =
        client.get("$baseUrl/materials") {
            parameter("classroomId", classroomId)
        }.body()

    override suspend fun createMaterial(material: MaterialDto): MaterialDto =
        client.post("$baseUrl/materials") {
            contentType(ContentType.Application.Json)
            setBody(material)
        }.body()

    override suspend fun updateMaterial(material: MaterialDto): MaterialDto =
        client.put("$baseUrl/materials/${material.id}") {
            contentType(ContentType.Application.Json)
            setBody(material)
        }.body()

    override suspend fun deleteMaterial(materialId: Long) {
        client.delete("$baseUrl/materials/$materialId")
    }

    override suspend fun getTasks(teacherId: Long): List<TaskDto> =
        client.get("$baseUrl/tasks") {
            parameter("teacherId", teacherId)
        }.body()

    override suspend fun createTask(task: TaskDto): TaskDto =
        client.post("$baseUrl/tasks") {
            contentType(ContentType.Application.Json)
            setBody(task)
        }.body()

    override suspend fun updateTask(task: TaskDto): TaskDto =
        client.put("$baseUrl/tasks/${task.id}") {
            contentType(ContentType.Application.Json)
            setBody(task)
        }.body()

    override suspend fun deleteTask(taskId: Long) {
        client.delete("$baseUrl/tasks/$taskId")
    }
}
