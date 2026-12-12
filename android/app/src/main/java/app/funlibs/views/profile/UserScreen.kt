package app.funlibs.views.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material3.CircularProgressIndicator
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
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.MainTab
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.counts
import app.funlibs.core.profile
import app.funlibs.core.report
import app.funlibs.models.Profile
import app.funlibs.models.ProfileStats
import app.funlibs.services.API
import app.funlibs.services.AvatarSpec
import app.funlibs.services.Config
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.ConfirmDialog
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.LibCard
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import app.funlibs.views.play.MenuRow
import app.funlibs.views.play.ReportSheet
import app.funlibs.views.play.ReportTarget
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch

/**
 * Someone's public profile, like the iOS `UserScreen`: their header, a follow button, their stats and their
 * stories, with report and block in the top bar menu. Your own id goes to the Profile tab.
 */
@Composable
fun UserScreen(userID: String) {
    val session = LocalSession.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var profile by remember { mutableStateOf<Profile?>(null) }
    var profileLoaded by remember { mutableStateOf(false) }
    var stats by remember { mutableStateOf<ProfileStats?>(null) }
    val libs = remember(userID) { ProfileLibPager { page -> API.authorLibs(userID, page) } }
    var following by remember { mutableStateOf(false) }
    var followBusy by remember { mutableStateOf(false) }
    var confirmBlock by remember { mutableStateOf(false) }
    var reporting by remember { mutableStateOf(false) }
    var menuOpen by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<AlertMessage?>(null) }
    var toast by remember { mutableStateOf<String?>(null) }
    var refreshing by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()

    val official = userID == Config.funLibsAccountID
    val name = profile?.username ?: "…"
    val isSelf = session.userID == userID
    // Guests can't follow, report or block.
    val canFollow = !official && !session.isGuest && session.userID != null && !isSelf
    val showsMenu = !official && !session.isGuest

    suspend fun load() = coroutineScope {
        val page = async { libs.reload() }
        profile = runCatching { API.profile(userID) }.getOrNull()
        profileLoaded = true
        runCatching { API.profileStats(userID) }.getOrNull()?.let { stats = it }
        val me = session.userID
        if (canFollow && me != null) following = runCatching { API.isFollowing(me, userID) }.getOrDefault(false)
        page.await()
    }

    LaunchedEffect(userID) {
        if (isSelf) {
            router.pop()
            router.go(MainTab.profile)
            return@LaunchedEffect
        }
        load()
    }
    LaunchedEffect(listState) {
        snapshotFlow { listState.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0 }.collect { last ->
            if (last >= listState.layoutInfo.totalItemsCount - 2) libs.loadMore()
        }
    }

    fun toggleFollow() {
        val me = session.userID ?: return
        followBusy = true
        val next = !following
        scope.launch {
            try {
                API.setFollowing(me, userID, next)
                following = next
                runCatching { API.profileStats(userID) }.getOrNull()?.let { stats = it }
            } catch (e: Exception) {
                error = AlertMessage.error(e, str.common.error)
            }
            followBusy = false
        }
    }

    FunScreen(
        profile?.username ?: "",
        actions = {
            if (showsMenu) {
                Box {
                    IconButton(onClick = { menuOpen = true }) { Icon(Icons.Filled.MoreHoriz, contentDescription = str.common.moreOptions, tint = Fun.colors.ink) }
                    DropdownMenu(expanded = menuOpen, onDismissRequest = { menuOpen = false }, containerColor = Fun.colors.surface) {
                        MenuRow(str.profile.report(name), Icons.Filled.Flag, destructive = true) {
                            menuOpen = false
                            reporting = true
                        }
                        MenuRow(str.common.blockName(name), Icons.Filled.Block, destructive = true) {
                            menuOpen = false
                            confirmBlock = true
                        }
                    }
                }
            }
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            PullToRefreshBox(refreshing, onRefresh = { scope.launch { refreshing = true; load(); refreshing = false } }, modifier = Modifier.fillMaxSize()) {
                LazyColumn(state = listState, modifier = Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally, contentPadding = PaddingValues(bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    item(key = "header") {
                        Column(Modifier.feedWidth().padding(top = 8.dp, bottom = 2.dp), verticalArrangement = Arrangement.spacedBy(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            if (!profileLoaded) {
                                Box(Modifier.height(124.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Fun.colors.ink2) }
                            } else {
                                ProfileHero(
                                    name,
                                    AvatarSpec.of(profile),
                                    official = official,
                                    subtitle = if (official) str.profile.official else stats?.let { str.counts.followers(it.followers) } ?: str.profile.storyteller,
                                    plus = profile?.isPlus == true,
                                )
                            }
                            Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                                if (canFollow) {
                                    val icon = @Composable { Icon(if (following) Icons.Filled.Check else Icons.Filled.PersonAdd, contentDescription = null, modifier = Modifier.size(20.dp)) }
                                    if (following) SecondaryButton(str.common.following, onClick = ::toggleFollow, enabled = !followBusy, icon = icon)
                                    else ProminentButton(str.common.follow, onClick = ::toggleFollow, busy = followBusy, icon = icon)
                                }
                                StatBlock(stats)
                                Text(str.profile.topLibs, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink, modifier = Modifier.fillMaxWidth().semantics { heading() })
                            }
                        }
                    }
                    if (libs.libs.isEmpty()) {
                        item(key = "empty") {
                            if (!libs.loaded) CircularProgressIndicator(color = Fun.colors.ink2, modifier = Modifier.padding(top = 24.dp))
                            else ProfileEmptyState(Icons.AutoMirrored.Outlined.MenuBook, str.profile.noPublished(name))
                        }
                    } else {
                        items(libs.libs, key = { it.id }) { lib ->
                            Box(Modifier.feedWidth().padding(horizontal = 20.dp)) { LibCard(lib, onDeleted = { libs.remove(lib.id) }) }
                        }
                        if (libs.loading && libs.loaded) item(key = "more") { CircularProgressIndicator(color = Fun.colors.ink2, modifier = Modifier.padding(vertical = 8.dp)) }
                    }
                }
            }
            ProfileToast(toast) { toast = null }
        }
    }

    if (confirmBlock) {
        ConfirmDialog(
            title = str.common.blockQuestion(name),
            message = str.common.blockStoriesMessage(name),
            confirm = str.common.block,
            cancel = str.common.cancel,
            destructive = true,
            onConfirm = {
                val me = session.userID ?: return@ConfirmDialog
                scope.launch {
                    try {
                        API.setBlocked(me, userID, true)
                        router.pop()
                    } catch (e: Exception) {
                        error = AlertMessage.error(e, str.common.error)
                    }
                }
            },
            onDismiss = { confirmBlock = false },
        )
    }
    if (reporting) ReportSheet(ReportTarget.User(userID, profile?.username), onClose = { reporting = false }) { toast = str.report.thanks }
    FunAlert(error) { error = null }
}
