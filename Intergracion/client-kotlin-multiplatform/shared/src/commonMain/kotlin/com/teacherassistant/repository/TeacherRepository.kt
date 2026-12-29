package com.teacherassistant.repository

import com.teacherassistant.dto.AttendanceBatchRequest
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.CourseDto
import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.dto.TaskDto

interface TeacherRepository {
    suspend fun getCourses(institutionId: Long): List<CourseDto>
    suspend fun createCourse(course: CourseDto): CourseDto
    suspend fun updateCourse(course: CourseDto): CourseDto
    suspend fun deleteCourse(courseId: Long)

    suspend fun getStudents(institutionId: Long, courseId: Long? = null): List<StudentDto>
    suspend fun createStudent(student: StudentDto): StudentDto
    suspend fun updateStudent(student: StudentDto): StudentDto
    suspend fun deleteStudent(studentId: Long)

    suspend fun getAttendance(courseId: Long, date: String): List<AttendanceRecordDto>
    suspend fun saveAttendanceBatch(request: AttendanceBatchRequest): List<AttendanceRecordDto>
    suspend fun getAttendanceHistory(
        institutionId: Long,
        courseId: Long? = null,
        studentId: Long? = null
    ): List<AttendanceRecordDto>

    suspend fun getMaterials(classroomId: Long): List<MaterialDto>
    suspend fun createMaterial(material: MaterialDto): MaterialDto
    suspend fun updateMaterial(material: MaterialDto): MaterialDto
    suspend fun deleteMaterial(materialId: Long)

    suspend fun getTasks(teacherId: Long): List<TaskDto>
    suspend fun createTask(task: TaskDto): TaskDto
    suspend fun updateTask(task: TaskDto): TaskDto
    suspend fun deleteTask(taskId: Long)
}
