package com.teacherassistant.domain.validators

object UrlValidator {
    private val secureUrlRegex = Regex("^https?://[\\w.-]+(:\\d+)?(/.*)?$")

    fun isValidUrl(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        return secureUrlRegex.matches(url.trim())
    }

    fun isValidMaterialFields(
        title: String?,
        url: String?,
        requireUrl: Boolean = false
    ): Boolean {
        if (title.isNullOrBlank()) return false
        if (requireUrl && !isValidUrl(url)) return false
        return true
    }

    fun isValidTaskFields(title: String?, dueDate: String?): Boolean {
        if (title.isNullOrBlank()) return false
        if (!dueDate.isNullOrBlank()) {
            val dateRegex = Regex("^\\d{4}-\\d{2}-\\d{2}$")
            return dateRegex.matches(dueDate.trim())
        }
        return true
    }
}
