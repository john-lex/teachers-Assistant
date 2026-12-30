package com.teacherassistant.repository

import io.ktor.client.HttpClient
import io.ktor.client.call.body
import io.ktor.client.request.post
import io.ktor.client.request.setBody
import io.ktor.http.ContentType
import io.ktor.http.contentType

class KtorAuthRepository(
    private val client: HttpClient,
    private val baseUrl: String = "https://backend-teacher.onrender.com/api"
) : AuthRepository {

    override suspend fun login(email: String, password: String): LoginResponse =
        client.post("$baseUrl/auth/login") {
            contentType(ContentType.Application.Json)
            setBody(LoginRequest(email, password))
        }.body()
}