package com.teacherassistant.dto

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class TaskDto(
    val id: Long? = null,
    @SerialName("teacher_id")
    val teacherId: Long,
    val title: String,
    @SerialName("due_date")
    val dueDate: String? = null,
    val completed: Boolean = false
)
