package app.funlibs.views.play

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import app.funlibs.core.LocalStrings
import app.funlibs.core.card
import app.funlibs.core.common
import app.funlibs.services.API
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import kotlinx.coroutines.launch

/** The heart and like count for a story, like the iOS `LikePill`. Guests are asked to make an account first. */
@Composable
fun LikePill(libID: Int) {
    val session = LocalSession.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var count by remember { mutableStateOf<Int?>(null) }
    var liked by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf<BrowseNotice?>(null) }

    LaunchedEffect(libID, session.userID) {
        runCatching { API.likeState(libID, if (session.isGuest) null else session.userID) }.getOrNull()?.let { (c, l) ->
            count = c
            liked = l
        }
    }

    fun toggle() {
        val me = session.userID
        if (session.isGuest || me == null) {
            notice = BrowseNotice(str.card.likeStoriesGuest)
            return
        }
        if (busy) return
        val next = !liked
        // Shown straight away, and put back if saving fails.
        liked = next
        count = maxOf(0, (count ?: 0) + if (next) 1 else -1)
        busy = true
        scope.launch {
            try {
                API.setLiked(libID, me, next)
            } catch (e: Exception) {
                liked = !next
                count = maxOf(0, (count ?: 0) + if (next) -1 else 1)
                notice = BrowseNotice(str.common.error, e.message)
            }
            busy = false
        }
    }

    TextButton(
        onClick = ::toggle,
        modifier = Modifier.semantics {
            contentDescription = if (liked) str.common.unlike else str.common.like
            stateDescription = count?.toString() ?: ""
            selected = liked
        },
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(
                if (liked) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                contentDescription = null,
                tint = if (liked) PlayPalette.heart else Fun.colors.ink,
                modifier = Modifier.size(20.dp),
            )
            Text(count?.toString() ?: "–", fontWeight = FontWeight.Bold, color = Fun.colors.ink)
        }
    }
    BrowseNoticeDialog(notice) { notice = null }
}
