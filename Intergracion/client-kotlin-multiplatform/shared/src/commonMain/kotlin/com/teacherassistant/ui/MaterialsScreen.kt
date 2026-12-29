package com.teacherassistant.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.MaterialDto
import com.teacherassistant.viewmodel.MaterialsViewModel
import com.teacherassistant.viewmodel.UiState

@Composable
fun MaterialsScreen(viewModel: MaterialsViewModel) {
    val state by viewModel.materialsState.collectAsState()
    var showForm by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf<MaterialDto?>(null) }

    LaunchedEffect(Unit) {
        viewModel.loadMaterials()
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Materiales de Estudio", style = MaterialTheme.typography.headlineSmall)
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
                    items(s.data) { material ->
                        MaterialCard(
                            material = material,
                            onEdit = { editing = material; showForm = true },
                            onDelete = { viewModel.deleteMaterial(material.id ?: 0L) }
                        )
                    }
                }
            }
        }
    }

    if (showForm) {
        MaterialFormDialog(
            initial = editing,
            onDismiss = { showForm = false },
            onSave = { material ->
                if (editing == null) viewModel.createMaterial(material)
                else viewModel.updateMaterial(material)
                showForm = false
            }
        )
    }
}

@Composable
private fun MaterialCard(material: MaterialDto, onEdit: () -> Unit, onDelete: () -> Unit) {
    Card(modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(material.title, style = MaterialTheme.typography.titleMedium)
            material.description?.let { Text(it, style = MaterialTheme.typography.bodySmall) }
            material.url?.let { Text("Enlace: $it", style = MaterialTheme.typography.bodySmall) }
            material.content?.let { Text(it, style = MaterialTheme.typography.bodySmall) }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onEdit) { Text("Editar") }
                TextButton(onClick = onDelete) { Text("Eliminar") }
            }
        }
    }
}

@Composable
private fun MaterialFormDialog(
    initial: MaterialDto?,
    onDismiss: () -> Unit,
    onSave: (MaterialDto) -> Unit
) {
    var title by remember { mutableStateOf(initial?.title ?: "") }
    var description by remember { mutableStateOf(initial?.description ?: "") }
    var url by remember { mutableStateOf(initial?.url ?: "") }
    var content by remember { mutableStateOf(initial?.content ?: "") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial == null) "Nuevo Material" else "Editar Material") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Título") })
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Descripción") }
                )
                OutlinedTextField(value = url, onValueChange = { url = it }, label = { Text("URL") })
                OutlinedTextField(value = content, onValueChange = { content = it }, label = { Text("Contenido") })
            }
        },
        confirmButton = {
            Button(onClick = {
                if (title.isNotBlank()) {
                    onSave(
                        MaterialDto(
                            id = initial?.id,
                            classroomId = initial?.classroomId ?: 1L,
                            title = title,
                            description = description.ifBlank { null },
                            url = url.ifBlank { null },
                            content = content.ifBlank { null }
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
