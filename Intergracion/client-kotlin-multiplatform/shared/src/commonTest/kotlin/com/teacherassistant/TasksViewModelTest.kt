package com.teacherassistant

import com.teacherassistant.repository.FakeTeacherRepository
import com.teacherassistant.viewmodel.TasksViewModel
import com.teacherassistant.viewmodel.UiState
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runTest
import kotlin.test.Test
import kotlin.test.assertTrue

@OptIn(ExperimentalCoroutinesApi::class)
class TasksViewModelTest {

    @Test
    fun loadTasks_emitsSuccess() = runTest {
        val repository = FakeTeacherRepository()
        val viewModel = TasksViewModel(repository, teacherId = 1L)

        viewModel.loadTasks()
        advanceUntilIdle()

        assertTrue(viewModel.tasksState.value is UiState.Success)
    }
}
