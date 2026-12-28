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
import com.teacherassistant.ui.MaterialsScreen
import com.teacherassistant.ui.StudentsScreen
import com.teacherassistant.ui.TasksScreen
import com.teacherassistant.viewmodel.AttendanceViewModel
import com.teacherassistant.viewmodel.CoursesViewModel
import com.teacherassistant.viewmodel.MaterialsViewModel
import com.teacherassistant.viewmodel.StudentsViewModel
import com.teacherassistant.viewmodel.TasksViewModel

@Composable
@Preview
fun App() {
    MaterialTheme {
        val repository = remember { FakeTeacherRepository() }
        val institutionId = 1L
        val coursesViewModel = remember { CoursesViewModel(repository, institutionId) }
        val studentsViewModel = remember { StudentsViewModel(repository, institutionId) }
        val attendanceViewModel = remember { AttendanceViewModel(repository, institutionId) }
        val materialsViewModel = remember { MaterialsViewModel(repository, institutionId) }
        val tasksViewModel = remember { TasksViewModel(repository, institutionId) }

        LaunchedEffect(Unit) {
            coursesViewModel.loadCourses()
            studentsViewModel.loadStudents()
        }

        var tab by remember { mutableStateOf(0) }

        Column(modifier = Modifier.fillMaxSize()) {
            ScrollableTabRow(selectedTabIndex = tab) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("Cursos") })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("Estudiantes") })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("Asistencia") })
                Tab(selected = tab == 3, onClick = { tab = 3 }, text = { Text("Materiales") })
                Tab(selected = tab == 4, onClick = { tab = 4 }, text = { Text("Tareas") })
            }
            when (tab) {
                0 -> CoursesSubjectsScreen(coursesViewModel)
                1 -> StudentsScreen(studentsViewModel)
                2 -> {
                    val students = remember {
                        listOf(
                            StudentDto(1, 1, 1, "Ana Pérez"),
                            StudentDto(2, 1, 1, "Carlos Gómez")
                        )
                    }
                    AttendanceScreen(attendanceViewModel, students, courseId = 1L)
                }
                3 -> MaterialsScreen(materialsViewModel)
                else -> TasksScreen(tasksViewModel)
            }
        }
    }
}
