package com.teacherassistant.dto

import kotlinx.serialization.Serializable

@Serializable
data class CourseDto(
    val id: Long? = null,
    val institutionId: Long,
    val name: String,
    val gradeLevel: String,
    val subject: String,
    val weeklyHours: Int? = null,
    val createdAt: String? = null
)
