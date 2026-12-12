package app.funlibs.views.game

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import app.funlibs.app.GameMode
import app.funlibs.core.LocalStrings
import app.funlibs.core.game
import app.funlibs.models.Lib
import app.funlibs.models.PackID
import app.funlibs.services.API
import app.funlibs.services.LocalAge
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.FunScreen
import kotlinx.coroutines.CancellationException

/** `/lib/[id]`: loads a story by id (from a pack when `pack` is set), then plays it solo. Like the iOS `LibLoaderScreen`. */
@Composable
fun LibLoaderScreen(id: Int, pack: PackID?) {
    val age = LocalAge.current
    val str = LocalStrings.current
    var lib by remember(id) { mutableStateOf<Lib?>(null) }
    var failed by remember(id) { mutableStateOf(false) }

    LaunchedEffect(id) {
        if (lib != null) return@LaunchedEffect
        failed = false
        try {
            lib = API.lib(id, pack, age.isKid)
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            failed = true
        }
    }

    val loaded = lib
    if (loaded != null) {
        GameScreen(loaded, GameMode.solo, null)
    } else {
        FunScreen("") { padding ->
            Box(Modifier.fillMaxSize().padding(padding).padding(top = 40.dp), contentAlignment = Alignment.TopCenter) {
                if (failed) Text(str.game.couldntLoad, style = FunType.body, color = Fun.colors.ink2, textAlign = TextAlign.Center, modifier = Modifier.padding(horizontal = 24.dp))
                else CircularProgressIndicator(color = Fun.colors.ink2)
            }
        }
    }
}
