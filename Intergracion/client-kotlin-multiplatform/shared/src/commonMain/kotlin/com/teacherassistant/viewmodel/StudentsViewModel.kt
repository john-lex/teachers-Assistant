package com.teacherassistant.viewmodel

import com.teacherassistant.dto.StudentDto
import com.teacherassistant.repository.TeacherRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class StudentsViewModel(
    private val repository: TeacherRepository,
    private val institutionId: Long
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private val _studentsState = MutableStateFlow<UiState<List<StudentDto>>>(UiState.Loading)
    val studentsState: StateFlow<UiState<List<StudentDto>>> = _studentsState

    fun loadStudents(courseId: Long? = null) {
        _studentsState.value = UiState.Loading
        scope.launch {
            try {
                val students = repository.getStudents(institutionId, courseId)
                _studentsState.value = UiState.Success(students)
            } catch (e: Exception) {
                _studentsState.value = UiState.Error(e.message ?: "Error al cargar estudiantes")
            }
        }
    }

    fun createStudent(student: StudentDto) {
        scope.launch {
            try {
                repository.createStudent(student)
                loadStudents(student.courseId)
            } catch (e: Exception) {
                _studentsState.value = UiState.Error(e.message ?: "Error al crear estudiante")
            }
        }
    }

    fun updateStudent(student: StudentDto) {
        scope.launch {
            try {
                repository.updateStudent(student)
                loadStudents(student.courseId)
            } catch (e: Exception) {
                _studentsState.value = UiState.Error(e.message ?: "Error al actualizar estudiante")
            }
        }
    }

    fun deleteStudent(studentId: Long) {
        scope.launch {
            try {
                repository.deleteStudent(studentId)
                loadStudents()
            } catch (e: Exception) {
                _studentsState.value = UiState.Error(e.message ?: "Error al eliminar estudiante")
            }
        }
    }
}
