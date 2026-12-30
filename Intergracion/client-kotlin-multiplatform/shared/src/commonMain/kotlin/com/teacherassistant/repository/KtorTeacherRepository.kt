package com.teacherassistant.repository

import com.teacherassistant.dto.AttendanceBatchRequest
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.AttendanceStatus
import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.dto.TaskDto
import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.*
import io.ktor.http.ContentType
import io.ktor.http.contentType
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

// --- DTOs internos para el backend real ---
@Serializable
private data class ClassroomOut(
    val id: Long? = null,
    val name: String? = null,
    val grade: String? = null,
    val description: String? = null,
    val active: Boolean = true
)

@Serializable
private data class ClassroomIn(
    val name: String,
    val grade: String,
    val description: String? = null
)

@Serializable
private data class StudentOut(
    val id: Long? = null,
    @SerialName("first_name") val firstName: String? = null,
    @SerialName("last_name") val lastName: String? = null,
    val email: String? = null,
    @SerialName("document_number") val documentNumber: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
private data class StudentIn(
    @SerialName("first_name") val firstName: String,
    @SerialName("last_name") val lastName: String,
    val email: String? = null,
    @SerialName("document_number") val documentNumber: String? = null
)

@Serializable
private data class AttendanceEntryIn(
    @SerialName("student_id") val studentId: Long,
    val status: String,
    val notes: String? = null
)

@Serializable
private data class AttendanceSaveIn(
    val day: String,
    val entries: List<AttendanceEntryIn>
)

@Serializable
private data class AttendanceOut(
    val id: Long? = null,
    @SerialName("student_id") val studentId: Long? = null,
    val status: String? = null,
    val notes: String? = null,
    @SerialName("classroom_id") val classroomId: Long? = null,
    val day: String? = null
)

@Serializable
private data class MaterialIn(
    val title: String,
    val description: String? = null,
    val url: String? = null,
    val content: String? = null
)

@Serializable
private data class MaterialOut(
    val id: Long? = null,
    @SerialName("classroom_id") val classroomId: Long? = null,
    val title: String? = null,
    val description: String? = null,
    val url: String? = null,
    val content: String? = null,
    @SerialName("created_at") val createdAt: String? = null
)

@Serializable
private data class TaskIn(
    val title: String,
    @SerialName("due_date") val dueDate: String? = null,
    val completed: Boolean = false
)

@Serializable
private data class TaskOut(
    val id: Long? = null,
    val title: String? = null,
    @SerialName("due_date") val dueDate: String? = null,
    val completed: Boolean = false
)

class KtorTeacherRepository(
    private val client: HttpClient,
    private val baseUrl: String = "https://backend-teacher.onrender.com/api"
) : TeacherRepository {

    // --- Cursos / Clases ---
    override suspend fun getCourses(institutionId: Long): List<CourseDto> =
        client.get("$baseUrl/classrooms").body<List<ClassroomOut>>().map {
            CourseDto(
                id = it.id,
                institutionId = institutionId,
                name = it.name ?: "",
                gradeLevel = it.grade ?: "",
                subject = it.description ?: "",
                weeklyHours = null,
                createdAt = null
            )
        }

    override suspend fun createCourse(course: CourseDto): CourseDto {
        val created: ClassroomOut = client.post("$baseUrl/classrooms") {
            contentType(ContentType.Application.Json)
            setBody(ClassroomIn(course.name, course.gradeLevel, course.subject))
        }.body()
        return course.copy(id = created.id)
    }

    override suspend fun updateCourse(course: CourseDto): CourseDto {
        client.put("$baseUrl/classrooms/${course.id}") {
            contentType(ContentType.Application.Json)
            setBody(ClassroomIn(course.name, course.gradeLevel, course.subject))
        }
        return course
    }

    override suspend fun deleteCourse(courseId: Long) {
        client.delete("$baseUrl/classrooms/$courseId")
    }

    // --- Estudiantes ---
    override suspend fun getStudents(institutionId: Long, courseId: Long?): List<StudentDto> =
        client.get("$baseUrl/students").body<List<StudentOut>>().map {
            StudentDto(
                id = it.id,
                institutionId = institutionId,
                courseId = null,
                fullName = "${it.firstName ?: ""} ${it.lastName ?: ""}".trim(),
                documentId = it.documentNumber,
                email = it.email,
                guardianName = null,
                guardianPhone = null,
                active = true
            )
        }

    override suspend fun createStudent(student: StudentDto): StudentDto {
        val parts = student.fullName.trim().split(" ", limit = 2)
        val first = parts.getOrNull(0) ?: student.fullName
        val last = parts.getOrNull(1) ?: ""
        val created: StudentOut = client.post("$baseUrl/students") {
            contentType(ContentType.Application.Json)
            setBody(StudentIn(first, last, student.email, student.documentId))
        }.body()
        return student.copy(id = created.id)
    }

    override suspend fun updateStudent(student: StudentDto): StudentDto {
        val parts = student.fullName.trim().split(" ", limit = 2)
        val first = parts.getOrNull(0) ?: student.fullName
        val last = parts.getOrNull(1) ?: ""
        client.put("$baseUrl/students/${student.id}") {
            contentType(ContentType.Application.Json)
            setBody(StudentIn(first, last, student.email, student.documentId))
        }
        return student
    }

    override suspend fun deleteStudent(studentId: Long) {
        client.delete("$baseUrl/students/$studentId")
    }

    // --- Asistencia ---
    override suspend fun getAttendance(courseId: Long, date: String): List<AttendanceRecordDto> =
        client.get("$baseUrl/classrooms/$courseId/attendance") {
            if (date.isNotBlank()) parameter("day", date)
        }.body<List<AttendanceOut>>().map {
            AttendanceRecordDto(
                id = it.id,
                institutionId = 1L,
                courseId = it.classroomId ?: courseId,
                studentId = it.studentId ?: 0L,
                date = it.day ?: date,
                status = mapStatusFromBackend(it.status ?: "PRESENT"),
                note = it.notes
            )
        }

    override suspend fun saveAttendanceBatch(request: AttendanceBatchRequest): List<AttendanceRecordDto> {
        val body = AttendanceSaveIn(
            day = request.date,
            entries = request.records.map {
                AttendanceEntryIn(
                    studentId = it.studentId,
                    status = mapStatusToBackend(it.status),
                    notes = it.note
                )
            }
        )
        client.put("$baseUrl/classrooms/${request.courseId}/attendance") {
            contentType(ContentType.Application.Json)
            setBody(body)
        }
        return request.records
    }

    override suspend fun getAttendanceHistory(
        institutionId: Long,
        courseId: Long?,
        studentId: Long?
    ): List<AttendanceRecordDto> {
        // El backend solo da asistencia por clase y día; devolvemos vacío si no hay courseId
        return if (courseId != null) getAttendance(courseId, "") else emptyList()
    }

    // --- Materiales ---
    override suspend fun getMaterials(classroomId: Long): List<MaterialDto> =
        client.get("$baseUrl/classrooms/$classroomId/materials").body<List<MaterialOut>>().map {
            MaterialDto(
                id = it.id,
                classroomId = it.classroomId ?: classroomId,
                title = it.title ?: "",
                description = it.description,
                url = it.url,
                content = it.content,
                createdAt = it.createdAt
            )
        }

    override suspend fun createMaterial(material: MaterialDto): MaterialDto {
        val created: MaterialOut = client.post("$baseUrl/classrooms/${material.classroomId}/materials") {
            contentType(ContentType.Application.Json)
            setBody(MaterialIn(material.title, material.description, material.url, material.content))
        }.body()
        return material.copy(id = created.id)
    }

    override suspend fun updateMaterial(material: MaterialDto): MaterialDto {
        client.put("$baseUrl/classrooms/${material.classroomId}/materials/${material.id}") {
            contentType(ContentType.Application.Json)
            setBody(MaterialIn(material.title, material.description, material.url, material.content))
        }
        return material
    }

    override suspend fun deleteMaterial(materialId: Long) {
        // Nota: el backend requiere classroomId; usamos 0 como fallback
        client.delete("$baseUrl/classrooms/0/materials/$materialId")
    }

    // --- Tareas ---
    override suspend fun getTasks(teacherId: Long): List<TaskDto> =
        client.get("$baseUrl/tasks").body<List<TaskOut>>().map {
            TaskDto(
                id = it.id,
                teacherId = teacherId,
                title = it.title ?: "",
                dueDate = it.dueDate,
                completed = it.completed
            )
        }

    override suspend fun createTask(task: TaskDto): TaskDto {
        val created: TaskOut = client.post("$baseUrl/tasks") {
            contentType(ContentType.Application.Json)
            setBody(TaskIn(task.title, task.dueDate, task.completed))
        }.body()
        return task.copy(id = created.id)
    }

    override suspend fun updateTask(task: TaskDto): TaskDto {
        client.put("$baseUrl/tasks/${task.id}") {
            contentType(ContentType.Application.Json)
            setBody(TaskIn(task.title, task.dueDate, task.completed))
        }
        return task
    }

    override suspend fun deleteTask(taskId: Long) {
        client.delete("$baseUrl/tasks/$taskId")
    }

    // --- Helpers de mapeo de estados ---
    private fun mapStatusToBackend(status: AttendanceStatus): String = when (status) {
        AttendanceStatus.PRESENTE -> "PRESENT"
        AttendanceStatus.AUSENTE -> "ABSENT"
        AttendanceStatus.TARDE -> "LATE"
        AttendanceStatus.EXCUSADO -> "EXCUSED"
    }

    private fun mapStatusFromBackend(status: String): AttendanceStatus = when (status.uppercase()) {
        "PRESENT" -> AttendanceStatus.PRESENTE
        "ABSENT" -> AttendanceStatus.AUSENTE
        "LATE" -> AttendanceStatus.TARDE
        "EXCUSED" -> AttendanceStatus.EXCUSADO
        else -> AttendanceStatus.PRESENTE
    }
}