package app.funlibs.views.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PersonRemove
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.LocalRouter
import app.funlibs.app.rememberPop
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.counts
import app.funlibs.core.deleteAccount
import app.funlibs.services.API
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.AvatarView
import app.funlibs.views.components.BottomBar
import app.funlibs.views.components.ConfirmDialog
import app.funlibs.views.components.DangerButton
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import kotlinx.coroutines.launch

/** Deletes the account and everything in it, after a second confirmation. Like the iOS `DeleteAccountScreen`. */
@Composable
fun DeleteAccountScreen() {
    val session = LocalSession.current
    val router = LocalRouter.current
    val pop = rememberPop()
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var publishedStories by remember { mutableStateOf<Int?>(null) }
    var confirming by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    val name = session.metadataUsername ?: str.common.guest

    LaunchedEffect(Unit) {
        val userID = session.userID ?: return@LaunchedEffect
        runCatching { API.profileStats(userID) }.getOrNull()?.let { publishedStories = it.libs }
    }

    fun remove() {
        busy = true
        scope.launch {
            try {
                session.deleteAccount(str)
                // Signed out: the root shows the welcome screen. Start the tabs afresh for whoever comes next.
                router.reset()
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.common.error)
            }
            busy = false
        }
    }

    FunScreen(
        str.deleteAccount.title,
        bottomBar = {
            BottomBar(maxWidth = 512.dp) {
                DangerButton(str.deleteAccount.confirm, onClick = { confirming = true }, busy = busy)
                Text(
                    str.deleteAccount.keep,
                    style = FunType.headline,
                    color = Fun.colors.ink,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable(enabled = !busy) { pop() }.padding(vertical = 13.dp),
                )
            }
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
            Column(
                Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 14.dp),
                verticalArrangement = Arrangement.spacedBy(18.dp),
            ) {
                Box(Modifier.size(56.dp).background(Fun.colors.dangerBackground, RoundedCornerShape(18.dp)), contentAlignment = Alignment.Center) {
                    Icon(Icons.Filled.PersonRemove, contentDescription = null, tint = Fun.colors.danger, modifier = Modifier.size(28.dp))
                }
                Text(str.deleteAccount.heading, fontSize = 32.sp, fontWeight = FontWeight.Black, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                Text(str.deleteAccount.body, style = FunType.body.copy(lineHeight = 26.sp), color = Fun.colors.ink2)
                Row(
                    Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(20.dp)).padding(vertical = 14.dp, horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    AvatarView(name, session.metadataAvatar, size = 44.dp)
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(name, style = FunType.body, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                        Text(publishedStories?.let { str.counts.publishedStories(it) } ?: " ", style = FunType.subheadline, color = Fun.colors.ink2)
                    }
                }
            }
        }
    }
    if (confirming) {
        ConfirmDialog(
            title = str.deleteAccount.sure,
            message = str.deleteAccount.sureBody,
            confirm = str.common.delete,
            cancel = str.common.cancel,
            destructive = true,
            onConfirm = ::remove,
            onDismiss = { confirming = false },
        )
    }
    FunAlert(alert) { alert = null }
}
