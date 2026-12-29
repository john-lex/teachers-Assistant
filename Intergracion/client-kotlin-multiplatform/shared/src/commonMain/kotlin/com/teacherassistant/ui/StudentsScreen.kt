package com.teacherassistant.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.viewmodel.StudentsViewModel
import com.teacherassistant.viewmodel.UiState

@Composable
fun StudentsScreen(viewModel: StudentsViewModel) {
    val state by viewModel.studentsState.collectAsState()
    var query by remember { mutableStateOf("") }
    var showForm by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<StudentDto?>(null) }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Mis Estudiantes", style = MaterialTheme.typography.headlineSmall)
            Button(onClick = { editing = null; showForm = true }) {
                Text("Nuevo")
            }
        }

        Spacer(Modifier.height(8.dp))

        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Buscar estudiante...") }
        )

        Spacer(Modifier.height(12.dp))

        when (val s = state) {
            is UiState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.CenterHorizontally))
            is UiState.Error -> Text("Error: ${s.message}", color = MaterialTheme.colorScheme.error)
            is UiState.Success -> {
                val filtered = s.data.filter {
                    it.fullName.contains(query, ignoreCase = true) ||
                            (it.documentId?.contains(query, ignoreCase = true) ?: false)
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(filtered) { student ->
                        StudentCard(
                            student = student,
                            onEdit = { editing = student; showForm = true },
                            onDelete = { viewModel.deleteStudent(student.id ?: 0L) }
                        )
                    }
                }
            }
        }
    }

    if (showForm) {
        StudentFormDialog(
            initial = editing,
            onDismiss = { showForm = false },
            onSave = { student ->
                if (editing == null) viewModel.createStudent(student)
                else viewModel.updateStudent(student)
                showForm = false
            }
        )
    }
}

@Composable
private fun StudentCard(student: StudentDto, onEdit: () -> Unit, onDelete: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier.padding(12.dp).fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(student.fullName, style = MaterialTheme.typography.titleMedium)
                Text("Doc: ${student.documentId ?: "N/A"} | Curso: ${student.courseId ?: "Sin asignar"}",
                    style = MaterialTheme.typography.bodySmall)
            }
            Row {
                TextButton(onClick = onEdit) { Text("Editar") }
                TextButton(onClick = onDelete) { Text("Eliminar") }
            }
        }
    }
}

@Composable
private fun StudentFormDialog(
    initial: StudentDto?,
    onDismiss: () -> Unit,
    onSave: (StudentDto) -> Unit
) {
    var name by remember { mutableStateOf(initial?.fullName ?: "") }
    var doc by remember { mutableStateOf(initial?.documentId ?: "") }
    var email by remember { mutableStateOf(initial?.email ?: "") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial == null) "Nuevo Estudiante" else "Editar Estudiante") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Nombre completo") })
                OutlinedTextField(value = doc, onValueChange = { doc = it }, label = { Text("Documento") })
                OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email") })
            }
        },
        confirmButton = {
            Button(onClick = {
                if (name.isNotBlank()) {
                    onSave(
                        StudentDto(
                            id = initial?.id,
                            institutionId = initial?.institutionId ?: 1L,
                            courseId = initial?.courseId,
                            fullName = name,
                            documentId = doc.ifBlank { null },
                            email = email.ifBlank { null }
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
