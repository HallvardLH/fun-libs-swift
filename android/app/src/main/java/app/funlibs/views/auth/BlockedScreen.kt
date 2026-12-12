package app.funlibs.views.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.Warning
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.funlibs.core.LocalStrings
import app.funlibs.core.blocked
import app.funlibs.core.common
import app.funlibs.models.Profile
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
import app.funlibs.views.components.LoadingBox
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

/** The people the user has blocked, each with an Unblock button. Like the iOS `BlockedScreen`. */
@Composable
fun BlockedScreen() {
    val session = LocalSession.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var people by remember { mutableStateOf<List<Profile>?>(null) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    var refreshing by remember { mutableStateOf(false) }

    suspend fun load() {
        val userID = session.userID
        if (userID == null) {
            people = emptyList()
            return
        }
        try {
            people = API.blocked(userID)
            loadError = null
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (people == null) loadError = e.message else alert = AlertMessage.error(e, str.common.error)
        }
    }

    LaunchedEffect(Unit) { load() }

    FunScreen(str.blocked.title) { padding ->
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
            val list = people
            when {
                list == null && loadError != null -> EmptyState(str.common.somethingWentWrong, Icons.Filled.Warning, loadError)
                list == null -> LoadingBox()
                else -> LazyColumn(Modifier.fillMaxSize(), contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp)) {
                    item {
                        Text(str.blocked.intro, style = FunType.subheadline, color = Fun.colors.ink2, modifier = Modifier.padding(start = 4.dp, bottom = 10.dp))
                    }
                    if (list.isEmpty()) item { EmptyState(str.blocked.none, Icons.Filled.Block) }
                    items(list, key = { it.id }) { person ->
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .padding(vertical = 3.dp)
                                .background(Fun.colors.surface, RoundedCornerShape(16.dp))
                                .heightIn(min = 60.dp)
                                .padding(horizontal = 14.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            AvatarView(person.username, AvatarSpec.of(person), size = 44.dp)
                            Text(
                                person.username ?: str.common.unknown,
                                style = FunType.body,
                                fontWeight = FontWeight.Bold,
                                color = Fun.colors.ink,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f),
                            )
                            OutlinedButton(onClick = {
                                val userID = session.userID ?: return@OutlinedButton
                                scope.launch {
                                    try {
                                        API.setBlocked(userID, person.id, false)
                                        load()
                                    } catch (e: Exception) {
                                        alert = AlertMessage.error(e, str.common.error)
                                    }
                                }
                            }) { Text(str.blocked.unblock, color = Fun.colors.ink) }
                        }
                    }
                }
            }
        }
    }
    FunAlert(alert) { alert = null }
}
