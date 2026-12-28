package com.teacherassistant.dto

import kotlinx.serialization.Serializable

@Serializable
enum class AttendanceStatus { PRESENTE, AUSENTE, TARDE, EXCUSADO }

@Serializable
data class AttendanceRecordDto(
    val id: Long? = null,
    val institutionId: Long,
    val courseId: Long,
    val studentId: Long,
    val date: String,               // formato "YYYY-MM-DD"
    val status: AttendanceStatus,
    val note: String? = null
)

@Serializable
data class AttendanceBatchRequest(
    val institutionId: Long,
    val courseId: Long,
    val date: String,
    val records: List<AttendanceRecordDto>
)
