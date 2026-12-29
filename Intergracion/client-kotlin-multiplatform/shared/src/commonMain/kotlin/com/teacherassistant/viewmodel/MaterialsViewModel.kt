package com.teacherassistant.viewmodel

import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.repository.TeacherRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class MaterialsViewModel(
    private val repository: TeacherRepository,
    private val classroomId: Long
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Unconfined)

    private val _materialsState = MutableStateFlow<UiState<List<MaterialDto>>>(UiState.Loading)
    val materialsState: StateFlow<UiState<List<MaterialDto>>> = _materialsState

    fun loadMaterials() {
        _materialsState.value = UiState.Loading
        scope.launch {
            try {
                _materialsState.value = UiState.Success(repository.getMaterials(classroomId))
            } catch (e: Exception) {
                _materialsState.value = UiState.Error(e.message ?: "Error al cargar materiales")
            }
        }
    }

    fun createMaterial(material: MaterialDto) {
        scope.launch {
            try {
                repository.createMaterial(material)
                loadMaterials()
            } catch (e: Exception) {
                _materialsState.value = UiState.Error(e.message ?: "Error al crear material")
            }
        }
    }

    fun updateMaterial(material: MaterialDto) {
        scope.launch {
            try {
                repository.updateMaterial(material)
                loadMaterials()
            } catch (e: Exception) {
                _materialsState.value = UiState.Error(e.message ?: "Error al actualizar material")
            }
        }
    }

    fun deleteMaterial(materialId: Long) {
        scope.launch {
            try {
                repository.deleteMaterial(materialId)
                loadMaterials()
            } catch (e: Exception) {
                _materialsState.value = UiState.Error(e.message ?: "Error al eliminar material")
            }
        }
    }
}
