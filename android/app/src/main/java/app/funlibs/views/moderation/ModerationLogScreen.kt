package app.funlibs.views.moderation

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.outlined.History
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.common
import app.funlibs.core.moderation
import app.funlibs.models.ModerationLogEntry
import app.funlibs.services.API
import app.funlibs.services.AvatarSpec
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.AvatarView
import app.funlibs.views.components.ConfirmDialog
import app.funlibs.views.components.EmptyState
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.LoadingBox
import app.funlibs.views.play.BrowseFormat
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

/**
 * Everything moderators and admins have done, newest first: who hid, brought back, banned, unbanned,
 * resolved or reopened what, and who changed whose role. Each entry can be undone (role changes by admins
 * only); undoing puts back what was there before and shows up in the log as an entry of its own.
 * Opened from the moderation screen's top bar. Like the iOS `ModerationLogScreen`.
 */
@Composable
fun ModerationLogScreen() {
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()

    var entries by remember { mutableStateOf<List<ModerationLogEntry>?>(null) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var canLoadMore by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    var busy by remember { mutableStateOf(setOf<Int>()) }
    var confirming by remember { mutableStateOf<ModerationLogEntry?>(null) }
    var refreshing by remember { mutableStateOf(false) }

    suspend fun load(more: Boolean) {
        val offset = if (more) entries?.size ?: 0 else 0
        try {
            val page = API.moderationLog(offset)
            val current = entries
            entries = if (more && current != null) current + page.filter { new -> current.none { it.id == new.id } } else page
            canLoadMore = page.size == API.moderationPageSize
            loadError = null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (entries == null) loadError = e.message else alert = AlertMessage.error(e, str.common.error)
        }
    }

    fun undo(entry: ModerationLogEntry) {
        busy = busy + entry.id
        scope.launch {
            try {
                API.revertModeration(entry.id)
                load(more = false)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.common.error)
            } finally {
                busy = busy - entry.id
            }
        }
    }

    LaunchedEffect(Unit) { load(more = false) }

    FunScreen(str.moderation.log) { padding ->
        PullToRefreshBox(
            isRefreshing = refreshing,
            onRefresh = {
                scope.launch {
                    refreshing = true
                    load(more = false)
                    refreshing = false
                }
            },
            modifier = Modifier.fillMaxSize().padding(padding),
        ) {
            val list = entries
            when {
                list == null && loadError != null -> EmptyState(str.common.somethingWentWrong, Icons.Filled.Warning, loadError)
                list == null -> LoadingBox()
                list.isEmpty() -> EmptyState(str.moderation.logEmpty, Icons.Outlined.History)
                else -> LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(list, key = { it.id }) { entry ->
                        Row(
                            Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(16.dp)).padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            val actorID = entry.actorID
                            Box(if (actorID != null) Modifier.clickable { router.push(Route.User(actorID)) } else Modifier) {
                                AvatarView(entry.actorUsername, AvatarSpec.of(entry.actor), size = 32.dp)
                            }
                            Column(
                                Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(3.dp),
                            ) {
                                Text(
                                    ModerationLogText.describe(entry, str),
                                    style = FunType.subheadline,
                                    color = if (entry.reverted) Fun.colors.ink2 else Fun.colors.ink,
                                    textDecoration = if (entry.reverted) TextDecoration.LineThrough else null,
                                )
                                val time = BrowseFormat.timeAgo(entry.createdAt, str.language)
                                val by = entry.revertedByUsername
                                Text(
                                    if (entry.reverted && by != null) time + " · " + str.moderation.undoneBy(by) else time,
                                    style = FunType.footnote,
                                    color = Fun.colors.ink2,
                                )
                            }
                            if (entry.canRevert) {
                                OutlinedButton(onClick = { confirming = entry }, enabled = entry.id !in busy) { Text(str.moderation.undo, color = Fun.colors.ink) }
                            }
                        }
                        if (entry.id == list.last().id && canLoadMore) {
                            LaunchedEffect(list.size) { load(more = true) }
                        }
                    }
                }
            }
        }
    }

    confirming?.let { entry ->
        ConfirmDialog(
            title = str.moderation.undoQuestion,
            message = str.moderation.undoBody,
            confirm = str.moderation.undo,
            cancel = str.common.cancel,
            onConfirm = { undo(entry) },
            onDismiss = { confirming = null },
        )
    }
    FunAlert(alert) { alert = null }
}

/** The sentence for a log entry: "hallvard hid the story “Pranks for nothing”". */
object ModerationLogText {
    fun describe(entry: ModerationLogEntry, str: Strings): String {
        val name = entry.actorUsername ?: str.common.unknown
        val person = entry.targetUsername ?: str.common.unknown
        val title = entry.libTitle?.takeIf { it.isNotEmpty() } ?: str.common.untitledStory
        return when (entry.action) {
            "hide_lib" -> str.moderation.didHideLib(name, title)
            "restore_lib" -> str.moderation.didRestoreLib(name, title)
            "hide_play" -> str.moderation.didHidePlay(name, person)
            "restore_play" -> str.moderation.didRestorePlay(name, person)
            "ban" -> str.moderation.didBan(name, person)
            "unban" -> str.moderation.didUnban(name, person)
            "resolve" -> str.moderation.didResolve(name)
            "reopen" -> str.moderation.didReopen(name)
            else -> when (entry.newRole) {
                "admin" -> str.moderation.didMakeAdmin(name, person)
                "moderator" -> str.moderation.didMakeModerator(name, person)
                else -> str.moderation.didRemoveFromTeam(name, person)
            }
        }
    }
}
