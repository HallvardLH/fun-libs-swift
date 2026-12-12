package app.funlibs.views.moderation

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material.icons.outlined.PersonRemove
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.WorkspacePremium
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.moderation
import app.funlibs.models.Profile
import app.funlibs.models.StaffMember
import app.funlibs.services.API
import app.funlibs.services.AvatarSpec
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.AvatarView
import app.funlibs.views.components.EmptyState
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.ListSection
import app.funlibs.views.components.LoadingBox
import app.funlibs.views.play.MenuRow
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Admins only: the moderators and admins, with a menu to change or take away anyone's role but your own,
 * and a username search to add people. Opened from the moderation screen's top bar. Like the iOS `TeamScreen`.
 */
@Composable
fun TeamScreen() {
    val session = LocalSession.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()

    var staff by remember { mutableStateOf<List<StaffMember>?>(null) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    var query by remember { mutableStateOf("") }
    var results by remember { mutableStateOf<List<Profile>>(emptyList()) }
    var busy by remember { mutableStateOf(setOf<String>()) }
    var refreshing by remember { mutableStateOf(false) }

    suspend fun load() {
        try {
            staff = API.staff()
            loadError = null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (staff == null) loadError = e.message else alert = AlertMessage.error(e, str.common.error)
        }
    }

    fun setRole(userID: String, role: String?) {
        busy = busy + userID
        scope.launch {
            try {
                API.setRole(userID, role)
                load()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.common.error)
            } finally {
                busy = busy - userID
            }
        }
    }

    fun roleName(role: String) = if (role == "admin") str.moderation.admin else str.moderation.moderator

    @Composable
    fun PersonRow(person: Profile, role: String?) {
        val me = person.id == session.userID
        var menuOpen by remember { mutableStateOf(false) }
        Row(
            Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                Modifier.weight(1f).clickable { router.push(Route.User(person.id)) },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                AvatarView(person.username, AvatarSpec.of(person), size = 40.dp)
                Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                    Text(person.username ?: str.common.unknown, style = FunType.body, fontWeight = FontWeight.Bold, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (role != null) {
                        Text(roleName(role) + if (me) " · " + str.common.you else "", style = FunType.footnote, color = Fun.colors.ink2)
                    }
                }
            }
            if (!me) {
                Box {
                    IconButton(onClick = { menuOpen = true }, enabled = person.id !in busy) {
                        Icon(if (role == null) Icons.Filled.Add else Icons.Filled.MoreHoriz, contentDescription = str.common.moreOptions, tint = Fun.colors.ink)
                    }
                    DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }, containerColor = Fun.colors.surface) {
                        if (role != "moderator") MenuRow(str.moderation.makeModerator, Icons.Outlined.Shield) {
                            menuOpen = false
                            setRole(person.id, "moderator")
                        }
                        if (role != "admin") MenuRow(str.moderation.makeAdmin, Icons.Outlined.WorkspacePremium) {
                            menuOpen = false
                            setRole(person.id, "admin")
                        }
                        if (role != null) MenuRow(str.moderation.removeFromTeam, Icons.Outlined.PersonRemove, destructive = true) {
                            menuOpen = false
                            setRole(person.id, null)
                        }
                    }
                }
            }
        }
    }

    LaunchedEffect(Unit) { load() }
    LaunchedEffect(query) {
        // Waits for a pause in typing before searching.
        delay(300)
        results = runCatching { API.searchAuthors(query, kidMode = false) }.getOrDefault(emptyList())
    }

    FunScreen(str.moderation.team) { padding ->
        PullToRefreshBox(
            isRefreshing = refreshing,
            onRefresh = {
                scope.launch {
                    refreshing = true
                    load()
                    refreshing = false
                }
            },
            modifier = Modifier.fillMaxSize().padding(padding),
        ) {
            val list = staff
            when {
                list == null && loadError != null -> EmptyState(str.common.somethingWentWrong, Icons.Filled.Warning, loadError)
                list == null -> LoadingBox()
                else -> Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
                    ListSection(footer = { Text(str.moderation.teamNote, style = FunType.footnote, color = Fun.colors.ink2) }) {
                        list.forEach { member -> PersonRow(member.profile, member.role) }
                    }
                    ListSection(str.moderation.addToTeam) {
                        Box(Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(horizontal = 16.dp, vertical = 12.dp), contentAlignment = Alignment.CenterStart) {
                            if (query.isEmpty()) Text(str.moderation.searchUsers, style = FunType.body, color = Fun.colors.ink3)
                            BasicTextField(
                                value = query,
                                onValueChange = { query = it },
                                singleLine = true,
                                textStyle = FunType.body.copy(color = Fun.colors.ink),
                                cursorBrush = SolidColor(Fun.colors.ink),
                                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.None, autoCorrectEnabled = false),
                                modifier = Modifier.fillMaxWidth(),
                            )
                        }
                        results.filter { person -> list.none { it.userID == person.id } }.forEach { person -> PersonRow(person, null) }
                    }
                }
            }
        }
    }
    FunAlert(alert) { alert = null }
}
