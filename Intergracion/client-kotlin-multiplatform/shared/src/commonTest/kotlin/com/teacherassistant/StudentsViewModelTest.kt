package com.teacherassistant

import com.teacherassistant.repository.FakeTeacherRepository
import com.teacherassistant.viewmodel.StudentsViewModel
import com.teacherassistant.viewmodel.UiState
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class StudentsViewModelTest {

    @Test
    fun loadStudents_emitsSuccess() = runTest {
        val repository = FakeTeacherRepository()
        val viewModel = StudentsViewModel(repository, institutionId = 1L)

        viewModel.loadStudents()

        // Espera breve a que la corrutina del ViewModel actualice el estado
        kotlinx.coroutines.delay(100)
        val state = viewModel.studentsState.value
        assertTrue(state is UiState.Success)
    }
}
