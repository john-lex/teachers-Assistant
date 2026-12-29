package com.teacherassistant.dto

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class MaterialDto(
    val id: Long? = null,
    @SerialName("classroom_id")
    val classroomId: Long,
    val title: String,
    val description: String? = null,
    val url: String? = null,
    val content: String? = null,
    @SerialName("created_at")
    val createdAt: String? = null
)
