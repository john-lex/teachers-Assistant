package com.teacherassistant.viewmodel

import com.teacherassistant.dto.TaskDto
import com.teacherassistant.repository.TeacherRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class TasksViewModel(
    private val repository: TeacherRepository,
    private val teacherId: Long
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Unconfined)

    private val _tasksState = MutableStateFlow<UiState<List<TaskDto>>>(UiState.Loading)
    val tasksState: StateFlow<UiState<List<TaskDto>>> = _tasksState

    fun loadTasks() {
        _tasksState.value = UiState.Loading
        scope.launch {
            try {
                _tasksState.value = UiState.Success(repository.getTasks(teacherId))
            } catch (e: Exception) {
                _tasksState.value = UiState.Error(e.message ?: "Error al cargar tareas")
            }
        }
    }

    fun createTask(task: TaskDto) {
        scope.launch {
            try {
                repository.createTask(task)
                loadTasks()
            } catch (e: Exception) {
                _tasksState.value = UiState.Error(e.message ?: "Error al crear tarea")
            }
        }
    }

    fun updateTask(task: TaskDto) {
        scope.launch {
            try {
                repository.updateTask(task)
                loadTasks()
            } catch (e: Exception) {
                _tasksState.value = UiState.Error(e.message ?: "Error al actualizar tarea")
            }
        }
    }

    fun deleteTask(taskId: Long) {
        scope.launch {
            try {
                repository.deleteTask(taskId)
                loadTasks()
            } catch (e: Exception) {
                _tasksState.value = UiState.Error(e.message ?: "Error al eliminar tarea")
            }
        }
    }

    fun toggleTaskCompleted(task: TaskDto) {
        updateTask(task.copy(completed = !task.completed))
    }
}
