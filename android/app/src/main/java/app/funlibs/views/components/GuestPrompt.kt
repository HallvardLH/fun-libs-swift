package app.funlibs.views.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.AutoFixHigh
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Brush
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Draw
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Inventory2
import androidx.compose.material.icons.filled.MarkEmailUnread
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.auth
import app.funlibs.core.common
import app.funlibs.core.guest
import app.funlibs.core.profile
import app.funlibs.services.AIService
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import kotlinx.coroutines.launch

/** One line of what a tab lets you do. */
data class GuestFeature(val icon: ImageVector, val text: String)

/** What a guest prompt says, for the Create, AI and Profile tabs. */
data class GuestPromptContent(val icon: ImageVector, val title: String, val features: List<GuestFeature>) {
    companion object {
        fun create(str: Strings) = GuestPromptContent(
            Icons.Filled.Draw,
            str.guest.createTitle,
            listOf(Icons.Filled.EditNote, Icons.Filled.Groups, Icons.Filled.Inventory2).zip(str.guest.create).map { GuestFeature(it.first, it.second) },
        )

        fun ai(str: Strings) = GuestPromptContent(
            Icons.Filled.AutoAwesome,
            str.guest.aiTitle,
            listOf(Icons.Filled.Chat, Icons.Filled.AutoFixHigh, Icons.Filled.CardGiftcard).zip(str.guest.ai(AIService.freeLimit)).map { GuestFeature(it.first, it.second) },
        )

        fun profile(str: Strings) = GuestPromptContent(
            Icons.Filled.PersonAdd,
            str.profile.yourProfile,
            listOf(Icons.Filled.BarChart, Icons.Filled.Favorite, Icons.Filled.Brush).zip(str.guest.profile).map { GuestFeature(it.first, it.second) },
        )
    }
}

/** Space between Sign in and the tab bar, the same on every tab. */
private val buttonsAboveTabBar = 40.dp

/**
 * What a guest sees on a tab that needs an account (Create, AI, Profile): what the tab lets you do,
 * then Create a free account and Sign in. Like the iOS `GuestPrompt`.
 */
@Composable
fun GuestPrompt(content: GuestPromptContent) {
    val router = LocalRouter.current
    val session = LocalSession.current
    val str = LocalStrings.current
    val pending = session.pendingEmail

    // Opening the link in the email confirms the account on the server; a fresh session picks it up.
    LaunchedEffect(pending) { if (pending != null) session.refresh() }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) {
        if (session.pendingEmail != null) app.funlibs.services.appScope.launch { session.refresh() }
    }

    BoxWithConstraints(Modifier.fillMaxSize().background(Fun.colors.ground)) {
        val minHeight = maxHeight
        Box(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
            Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().heightIn(min = minHeight).padding(start = 24.dp, end = 24.dp, top = 24.dp, bottom = buttonsAboveTabBar)) {
                Spacer(Modifier.weight(1f))
                if (pending != null) {
                    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Icon(Icons.Filled.MarkEmailUnread, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(52.dp))
                        Text(str.auth.checkInbox, style = FunType.largeTitle, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                        Text(pending, style = FunType.headline, color = Fun.colors.ink)
                        Text(str.auth.checkInboxSub, style = FunType.body, color = Fun.colors.ink2)
                    }
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                        Icon(content.icon, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(52.dp))
                        Text(content.title, style = FunType.largeTitle, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                        Column(Modifier.padding(top = 4.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                            content.features.forEach { feature ->
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Box(Modifier.size(32.dp).background(FunColors.Marker, CircleShape), contentAlignment = Alignment.Center) {
                                        Icon(feature.icon, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(18.dp))
                                    }
                                    Text(feature.text, style = FunType.body, color = Fun.colors.ink2)
                                }
                            }
                        }
                    }
                }
                // The buttons keep their space while waiting for the email, so nothing jumps.
                Column(
                    Modifier.padding(top = 24.dp).alpha(if (pending == null) 1f else 0f),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    ProminentButton(str.common.createFreeAccount, onClick = { router.push(Route.CreateAccount) }, enabled = pending == null)
                    SecondaryButton(str.common.signIn, onClick = { router.push(Route.SignIn) }, enabled = pending == null)
                }
            }
        }
    }
}

