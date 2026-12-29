package com.teacherassistant.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.TaskDto
import com.teacherassistant.viewmodel.TasksViewModel
import com.teacherassistant.viewmodel.UiState

@Composable
fun TasksScreen(viewModel: TasksViewModel) {
    val state by viewModel.tasksState.collectAsState()
    var filter by remember { mutableStateOf<Boolean?>(null) }
    var showForm by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.loadTasks()
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Tareas y Calendario", style = MaterialTheme.typography.headlineSmall)
            Button(onClick = { showForm = true }) {
                Text("Nueva")
            }
        }

        Spacer(Modifier.height(8.dp))

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(selected = filter == null, onClick = { filter = null }, label = { Text("Todas") })
            FilterChip(selected = filter == false, onClick = { filter = false }, label = { Text("Pendientes") })
            FilterChip(selected = filter == true, onClick = { filter = true }, label = { Text("Completadas") })
        }

        Spacer(Modifier.height(12.dp))

        when (val s = state) {
            is UiState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.CenterHorizontally))
            is UiState.Error -> Text("Error: ${s.message}", color = MaterialTheme.colorScheme.error)
            is UiState.Success -> {
                val filtered = s.data.filter { filter == null || it.completed == filter }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(filtered) { task ->
                        TaskCard(task = task, onToggle = { viewModel.toggleTaskCompleted(task) })
                    }
                }
            }
        }
    }

    if (showForm) {
        TaskFormDialog(
            onDismiss = { showForm = false },
            onSave = { task ->
                viewModel.createTask(task)
                showForm = false
            }
        )
    }
}

@Composable
private fun TaskCard(task: TaskDto, onToggle: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.padding(12.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(task.title, style = MaterialTheme.typography.titleMedium)
                task.dueDate?.let { Text("Fecha: $it", style = MaterialTheme.typography.bodySmall) }
            }
            Checkbox(checked = task.completed, onCheckedChange = { onToggle() })
        }
    }
}

@Composable
private fun TaskFormDialog(
    onDismiss: () -> Unit,
    onSave: (TaskDto) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var dueDate by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Nueva Tarea") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Título") })
                OutlinedTextField(
                    value = dueDate,
                    onValueChange = { dueDate = it },
                    label = { Text("Fecha (YYYY-MM-DD)") }
                )
            }
        },
        confirmButton = {
            Button(onClick = {
                if (title.isNotBlank()) {
                    onSave(
                        TaskDto(
                            teacherId = 1L,
                            title = title,
                            dueDate = dueDate.ifBlank { null },
                            completed = false
                        )
                    )
                }
            }) { Text("Guardar") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancelar") }
        }
    )
}
