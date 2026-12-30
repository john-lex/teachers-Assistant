package com.teacherassistant.repository

import io.ktor.client.HttpClient
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.client.plugins.defaultRequest
import io.ktor.client.request.header
import io.ktor.http.HttpHeaders
import io.ktor.serialization.kotlinx.json.json
import kotlinx.serialization.json.Json

object TokenStore {
    var token: String? = null
}

fun createHttpClient(): HttpClient = HttpClient {
    install(ContentNegotiation) {
        json(Json {
            ignoreUnknownKeys = true
            isLenient = true
        })
    }
    install(HttpTimeout) {
        requestTimeoutMillis = 90_000   // 90 segundos (para el cold start de Render)
        connectTimeoutMillis = 30_000
        socketTimeoutMillis = 90_000
    }
    defaultRequest {
        TokenStore.token?.let { token ->
            header(HttpHeaders.Authorization, "Bearer $token")
        }
    }
}