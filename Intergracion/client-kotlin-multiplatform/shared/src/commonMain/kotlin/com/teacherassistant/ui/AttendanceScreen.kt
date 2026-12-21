package com.teacherassistant.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.AttendanceRecordDto
import com.teacherassistant.dto.AttendanceStatus
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.viewmodel.AttendanceViewModel
import com.teacherassistant.viewmodel.UiState

@Composable
fun AttendanceScreen(
    viewModel: AttendanceViewModel,
    students: List<StudentDto>,
    courseId: Long,
    date: String = "2026-12-15"
) {
    val state by viewModel.attendanceState.collectAsState()
    val marks = remember { mutableStateMapOf<Long, AttendanceStatus>() }

    LaunchedEffect(courseId, date) {
        viewModel.loadAttendance(courseId, date)
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Control de Asistencia", style = MaterialTheme.typography.headlineSmall)
        Spacer(Modifier.height(8.dp))
        Text("Curso ID: $courseId | Fecha: $date", style = MaterialTheme.typography.bodySmall)
        Spacer(Modifier.height(12.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(students) { student ->
                val current = marks[student.id ?: 0L]
                Card(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.padding(12.dp).fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(student.fullName, modifier = Modifier.weight(1f))
                        AttendanceStatus.values().forEach { status ->
                            val selected = current == status
                            FilterChip(
                                selected = selected,
                                onClick = { marks[student.id ?: 0L] = status },
                                label = { Text(status.name.take(1)) },
                                modifier = Modifier.padding(horizontal = 2.dp)
                            )
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(12.dp))
        Button(
            onClick = {
                val records = students.mapNotNull { s ->
                    val id = s.id ?: return@mapNotNull null
                    val status = marks[id] ?: AttendanceStatus.PRESENTE
                    AttendanceRecordDto(
                        institutionId = 1L,
                        courseId = courseId,
                        studentId = id,
                        date = date,
                        status = status
                    )
                }
                viewModel.saveBatch(courseId, date, records)
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Guardar Asistencia por Lote")
        }
    }
}