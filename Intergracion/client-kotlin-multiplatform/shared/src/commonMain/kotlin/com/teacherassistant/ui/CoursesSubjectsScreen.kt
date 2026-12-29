package com.teacherassistant.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.CourseDto
import com.teacherassistant.viewmodel.CoursesViewModel
import com.teacherassistant.viewmodel.UiState

@Composable
fun CoursesSubjectsScreen(viewModel: CoursesViewModel) {
    val state by viewModel.coursesState.collectAsState()
    var showForm by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<CourseDto?>(null) }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Cursos y Asignaturas", style = MaterialTheme.typography.headlineSmall)
            Button(onClick = { editing = null; showForm = true }) {
                Text("Nuevo")
            }
        }

        Spacer(Modifier.height(12.dp))

        when (val s = state) {
            is UiState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.CenterHorizontally))
            is UiState.Error -> Text("Error: ${s.message}", color = MaterialTheme.colorScheme.error)
            is UiState.Success -> {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(s.data) { course ->
                        CourseCard(
                            course = course,
                            onEdit = { editing = course; showForm = true },
                            onDelete = { viewModel.deleteCourse(course.id ?: 0L) }
                        )
                    }
                }
            }
        }
    }

    if (showForm) {
        CourseFormDialog(
            initial = editing,
            onDismiss = { showForm = false },
            onSave = { course ->
                if (editing == null) viewModel.createCourse(course)
                else viewModel.updateCourse(course)
                showForm = false
            }
        )
    }
}

@Composable
private fun CourseCard(course: CourseDto, onEdit: () -> Unit, onDelete: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.padding(12.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(course.name, style = MaterialTheme.typography.titleMedium)
                Text("${course.gradeLevel} - ${course.subject}", style = MaterialTheme.typography.bodySmall)
            }
            Row {
                TextButton(onClick = onEdit) { Text("Editar") }
                TextButton(onClick = onDelete) { Text("Eliminar") }
            }
        }
    }
}

@Composable
private fun CourseFormDialog(
    initial: CourseDto?,
    onDismiss: () -> Unit,
    onSave: (CourseDto) -> Unit
) {
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var grade by remember { mutableStateOf(initial?.gradeLevel ?: "") }
    var subject by remember { mutableStateOf(initial?.subject ?: "") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial == null) "Nuevo Curso" else "Editar Curso") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Nombre") })
                OutlinedTextField(value = grade, onValueChange = { grade = it }, label = { Text("Grado (ej. 5B)") })
                OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text("Asignatura") })
            }
        },
        confirmButton = {
            Button(onClick = {
                if (name.isNotBlank() && grade.isNotBlank() && subject.isNotBlank()) {
                    onSave(
                        CourseDto(
                            id = initial?.id,
                            institutionId = initial?.institutionId ?: 1L,
                            name = name,
                            gradeLevel = grade,
                            subject = subject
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
