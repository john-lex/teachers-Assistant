package com.teacherassistant

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform
