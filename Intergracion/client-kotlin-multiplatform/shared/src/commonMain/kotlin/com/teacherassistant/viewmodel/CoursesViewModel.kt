package com.teacherassistant.viewmodel

import com.teacherassistant.dto.CourseDto
import com.teacherassistant.repository.TeacherRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class CoursesViewModel(
    private val repository: TeacherRepository,
    private val institutionId: Long
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private val _coursesState = MutableStateFlow<UiState<List<CourseDto>>>(UiState.Loading)
    val coursesState: StateFlow<UiState<List<CourseDto>>> = _coursesState

    fun loadCourses() {
        _coursesState.value = UiState.Loading
        scope.launch {
            try {
                val courses = repository.getCourses(institutionId)
                _coursesState.value = UiState.Success(courses)
            } catch (e: Exception) {
                _coursesState.value = UiState.Error(e.message ?: "Error al cargar cursos")
            }
        }
    }

    fun createCourse(course: CourseDto) {
        scope.launch {
            try {
                repository.createCourse(course)
                loadCourses()
            } catch (e: Exception) {
                _coursesState.value = UiState.Error(e.message ?: "Error al crear curso")
            }
        }
    }

    fun updateCourse(course: CourseDto) {
        scope.launch {
            try {
                repository.updateCourse(course)
                loadCourses()
            } catch (e: Exception) {
                _coursesState.value = UiState.Error(e.message ?: "Error al actualizar curso")
            }
        }
    }

    fun deleteCourse(courseId: Long) {
        scope.launch {
            try {
                repository.deleteCourse(courseId)
                loadCourses()
            } catch (e: Exception) {
                _coursesState.value = UiState.Error(e.message ?: "Error al eliminar curso")
            }
        }
    }
}
