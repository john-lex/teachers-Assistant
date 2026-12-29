package com.teacherassistant

import com.teacherassistant.repository.FakeTeacherRepository
import com.teacherassistant.viewmodel.MaterialsViewModel
import com.teacherassistant.viewmodel.UiState
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class MaterialsViewModelTest {

    @Test
    fun loadMaterials_emitsSuccess() = runTest {
        val repository = FakeTeacherRepository()
        val viewModel = MaterialsViewModel(repository, classroomId = 1L)

        viewModel.loadMaterials()
        advanceUntilIdle()

        assertTrue(viewModel.materialsState.value is UiState.Success)
    }
}
