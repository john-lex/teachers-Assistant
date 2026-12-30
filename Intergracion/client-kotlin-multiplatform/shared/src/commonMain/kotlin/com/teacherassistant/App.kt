package com.teacherassistant

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.teacherassistant.dto.StudentDto
import com.teacherassistant.repository.*
import com.teacherassistant.ui.*
import com.teacherassistant.viewmodel.*
import kotlinx.coroutines.launch

@Composable
@Preview
fun App() {
    MaterialTheme {
        val client = remember { createHttpClient() }
        val authRepo = remember { KtorAuthRepository(client) }
        val repository = remember { KtorTeacherRepository(client) }

        var loggedIn by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        var loading by remember { mutableStateOf(false) }
        val scope = rememberCoroutineScope()

        if (!loggedIn) {
            Column(
                modifier = Modifier.fillMaxSize().padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("Teacher Assistant — Login", style = MaterialTheme.typography.headlineSmall)
                Spacer(Modifier.height(16.dp))
                var email by remember { mutableStateOf("docente@teacherassistant.edu.co") }
                var password by remember { mutableStateOf("Docente2026*") }
                OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email") })
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(value = password, onValueChange = { password = it }, label = { Text("Contraseña") })
                Spacer(Modifier.height(16.dp))
                Button(
                    onClick = {
                        loading = true
                        error = null
                        scope.launch {
                            try {
                                val res = authRepo.login(email, password)
                                TokenStore.token = res.accessToken
                                loggedIn = true
                            } catch (e: Exception) {
                                error = e.message ?: "Error de login"
                            } finally {
                                loading = false
                            }
                        }
                    },
                    enabled = !loading
                ) {
                    Text(if (loading) "Ingresando..." else "Ingresar")
                }
                error?.let {
                    Spacer(Modifier.height(8.dp))
                    Text("Error: $it", color = MaterialTheme.colorScheme.error)
                }
            }
        } else {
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
}