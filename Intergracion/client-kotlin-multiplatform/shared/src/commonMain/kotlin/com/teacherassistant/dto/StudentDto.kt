package com.teacherassistant.dto

import kotlinx.serialization.Serializable

@Serializable
data class StudentDto(
    val id: Long? = null,
    val institutionId: Long,
    val courseId: Long? = null,
    val fullName: String,
    val documentId: String? = null,
    val email: String? = null,
    val guardianName: String? = null,
    val guardianPhone: String? = null,
    val active: Boolean = true
)
