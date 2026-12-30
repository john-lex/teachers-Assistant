package com.teacherassistant.repository

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class LoginRequest(
    val email: String,
    val password: String
)

@Serializable
data class TeacherInfo(
    val id: Long,
    val name: String,
    val email: String
)

@Serializable
data class LoginResponse(
    @SerialName("access_token")
    val accessToken: String,
    @SerialName("token_type")
    val tokenType: String,
    val teacher: TeacherInfo
)

interface AuthRepository {
    suspend fun login(email: String, password: String): LoginResponse
}