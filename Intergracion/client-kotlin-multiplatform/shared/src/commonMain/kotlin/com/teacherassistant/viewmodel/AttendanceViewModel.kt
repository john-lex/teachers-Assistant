package com.teacherassistant.viewmodel

import com.teacherassistant.dto.AttendanceBatchRequest
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.repository.TeacherRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class AttendanceViewModel(
    private val repository: TeacherRepository,
    private val institutionId: Long
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private val _attendanceState = MutableStateFlow<UiState<List<AttendanceRecordDto>>>(UiState.Loading)
    val attendanceState: StateFlow<UiState<List<AttendanceRecordDto>>> = _attendanceState

    private val _historyState = MutableStateFlow<UiState<List<AttendanceRecordDto>>>(UiState.Loading)
    val historyState: StateFlow<UiState<List<AttendanceRecordDto>>> = _historyState

    fun loadAttendance(courseId: Long, date: String) {
        _attendanceState.value = UiState.Loading
        scope.launch {
            try {
                _attendanceState.value = UiState.Success(repository.getAttendance(courseId, date))
            } catch (e: Exception) {
                _attendanceState.value = UiState.Error(e.message ?: "Error al cargar asistencia")
            }
        }
    }

    fun saveBatch(courseId: Long, date: String, records: List<AttendanceRecordDto>) {
        scope.launch {
            try {
                repository.saveAttendanceBatch(
                    AttendanceBatchRequest(institutionId, courseId, date, records)
                )
                loadAttendance(courseId, date)
            } catch (e: Exception) {
                _attendanceState.value = UiState.Error(e.message ?: "Error al guardar asistencia")
            }
        }
    }

    fun loadHistory(courseId: Long? = null, studentId: Long? = null) {
        _historyState.value = UiState.Loading
        scope.launch {
            try {
                _historyState.value = UiState.Success(
                    repository.getAttendanceHistory(institutionId, courseId, studentId)
                )
            } catch (e: Exception) {
                _historyState.value = UiState.Error(e.message ?: "Error al cargar historial")
            }
        }
    }
}
