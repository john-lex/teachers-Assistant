package com.teacherassistant

import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.AttendanceStatus
import com.teacherassistant.repository.FakeTeacherRepository
import com.teacherassistant.viewmodel.AttendanceViewModel
import com.teacherassistant.viewmodel.UiState
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class AttendanceViewModelTest {

    @Test
    fun saveBatch_thenLoad_emitsSuccess() = runTest {
        val repository = FakeTeacherRepository()
        val viewModel = AttendanceViewModel(repository, institutionId = 1L)

        val records = listOf(
            AttendanceRecordDto(
                institutionId = 1L,
                courseId = 1L,
                studentId = 1L,
                date = "2026-12-15",
                status = AttendanceStatus.PRESENTE
            )
        )
        viewModel.saveBatch(1L, "2026-12-15", records)

        // Esperar hasta que el estado sea Success (máximo 2 segundos)
        val ok = waitUntil(timeoutMillis = 2000) {
            viewModel.attendanceState.value is UiState.Success
        }
        assertTrue(ok)
    }

    private suspend fun waitUntil(timeoutMillis: Long, condition: () -> Boolean): Boolean {
        val start = kotlin.time.TimeSource.Monotonic.markNow()
        while (!condition()) {
            if (start.elapsedNow().inWholeMilliseconds > timeoutMillis) return false
            kotlinx.coroutines.delay(50)
        }
        return true
    }
}
