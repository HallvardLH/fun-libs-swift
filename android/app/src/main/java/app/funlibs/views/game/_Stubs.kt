package app.funlibs.views.game

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable

@Composable
fun GameScreen(lib: app.funlibs.models.Lib, mode: app.funlibs.app.GameMode, party: app.funlibs.app.PartyConfig?) { Text("GameScreen") }

@Composable
fun LibLoaderScreen(id: Int, pack: app.funlibs.models.PackID?) { Text("LibLoaderScreen") }

@Composable
fun PartySetupScreen(lib: app.funlibs.models.Lib) { Text("PartySetupScreen") }
