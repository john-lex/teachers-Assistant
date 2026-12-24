package com.teacherassistant

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.repository.FakeTeacherRepository
import com.teacherassistant.ui.AttendanceScreen
import com.teacherassistant.ui.CoursesSubjectsScreen
import com.teacherassistant.ui.StudentsScreen
import com.teacherassistant.viewmodel.AttendanceViewModel
import com.teacherassistant.viewmodel.CoursesViewModel
import com.teacherassistant.viewmodel.StudentsViewModel

@Composable
@Preview
fun App() {
    MaterialTheme {
        val repository = remember { FakeTeacherRepository() }
        val institutionId = 1L
        val coursesViewModel = remember { CoursesViewModel(repository, institutionId) }
        val studentsViewModel = remember { StudentsViewModel(repository, institutionId) }
        val attendanceViewModel = remember { AttendanceViewModel(repository, institutionId) }

        LaunchedEffect(Unit) {
            coursesViewModel.loadCourses()
            studentsViewModel.loadStudents()
        }

        var tab by remember { mutableStateOf(0) }

        Column(modifier = Modifier.fillMaxSize()) {
            TabRow(selectedTabIndex = tab) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("Cursos") })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("Estudiantes") })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("Asistencia") })
            }
            when (tab) {
                0 -> CoursesSubjectsScreen(coursesViewModel)
                1 -> StudentsScreen(studentsViewModel)
                else -> {
                    val students = remember {
                        listOf(
                            StudentDto(1, 1, 1, "Ana Pérez"),
                            StudentDto(2, 1, 1, "Carlos Gómez")
                        )
                    }
                    AttendanceScreen(attendanceViewModel, students, courseId = 1L)
                }
            }
        }
    }
}