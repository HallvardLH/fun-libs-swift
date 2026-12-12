package app.funlibs.views.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.funlibs.core.LocalStrings
import app.funlibs.core.counts
import app.funlibs.core.stats
import app.funlibs.models.Lib
import app.funlibs.models.ProfileStats
import app.funlibs.services.API
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.FunScreen
import kotlinx.coroutines.launch

/** Your stats, like the iOS `StatsScreen`: the stat tiles, then plays per story as bars, most played first. */
@Composable
fun StatsScreen() {
    val session = LocalSession.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var stats by remember { mutableStateOf<ProfileStats?>(null) }
    var libs by remember { mutableStateOf(listOf<Lib>()) }
    var refreshing by remember { mutableStateOf(false) }
    val maxPlays = maxOf(1, libs.maxOfOrNull { it.plays } ?: 0)

    /** The stats and the first page of stories (most played first). */
    suspend fun load() {
        val id = session.userID ?: return
        runCatching { API.profileStats(id) }.getOrNull()?.let { stats = it }
        runCatching { API.authorLibs(id, 0) }.getOrNull()?.let { libs = it }
    }
    LaunchedEffect(Unit) { load() }

    FunScreen(str.stats.title) { padding ->
        PullToRefreshBox(refreshing, onRefresh = { scope.launch { refreshing = true; load(); refreshing = false } }, modifier = Modifier.fillMaxSize().padding(padding)) {
            Box(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
                Column(Modifier.feedWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    StatBlock(stats)
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(str.stats.byStory, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink, modifier = Modifier.weight(1f).semantics { heading() })
                        Text(str.stats.mostPlayedFirst, style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2)
                    }
                    Column(Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(24.dp)).padding(horizontal = 16.dp)) {
                        if (libs.isEmpty()) {
                            Text(str.stats.publishToSee, color = Fun.colors.ink2, modifier = Modifier.padding(vertical = 18.dp))
                        } else {
                            libs.forEachIndexed { i, lib ->
                                if (i > 0) HorizontalDivider(color = Fun.colors.track)
                                StatsStoryRow(lib, maxPlays)
                            }
                        }
                    }
                    Text(str.stats.playCounts, style = FunType.footnote, color = Fun.colors.ink2)
                }
            }
        }
    }
}

@Composable
private fun StatsStoryRow(lib: Lib, maxPlays: Int) {
    val str = LocalStrings.current
    val primary = Fun.colors.primaryInk
    Column(Modifier.padding(vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(lib.title, style = FunType.headline, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
            Icon(Icons.Filled.Favorite, contentDescription = null, tint = Fun.colors.ink2, modifier = Modifier.size(12.dp))
            Text(ProfileFormat.number(lib.likeCount, str.language), style = FunType.footnote, fontWeight = FontWeight.Bold, color = Fun.colors.ink2)
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            BoxWithConstraints(Modifier.weight(1f).height(10.dp).background(Fun.colors.track, CircleShape)) {
                Box(Modifier.fillMaxHeight().width(maxWidth * (lib.plays.toFloat() / maxPlays)).background(primary, CircleShape))
            }
            Text(str.counts.plays(ProfileFormat.number(lib.plays, str.language)), style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink, maxLines = 1, textAlign = TextAlign.End, modifier = Modifier.width(80.dp))
        }
        // "12 words · Funny, Spooky"
        val tags = lib.tagList.joinToString(", ") { tag ->
            val label = str.dynamic("tags.$tag")
            if (label.isEmpty() || label == "tags.$tag") tag else label
        }
        Text(str.counts.words(lib.wordCount) + if (tags.isNotEmpty()) " · $tags" else "", style = FunType.footnote, color = Fun.colors.ink2)
    }
}
