package app.funlibs.views.auth

import app.funlibs.views.components.HighlightedText
import app.funlibs.views.components.highlighted
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.Entry
import app.funlibs.app.LocalAuthPath
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.app.StackHost
import app.funlibs.app.backStackOf
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.welcome
import app.funlibs.services.LocalSession
import app.funlibs.theme.DarkFunTheme
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import kotlinx.coroutines.launch

/**
 * Shown at the root when signed out (and not in Kids mode): create an account, sign in or go on as a guest.
 * It sits outside the tabs, so it has its own back stack for sign in and sign up. Like the iOS `WelcomeScreen`.
 */
@Composable
fun WelcomeScreen() {
    val path = remember { backStackOf(Route.Root(app.funlibs.app.MainTab.play)) }
    CompositionLocalProvider(LocalAuthPath provides path) {
        WelcomeStack(path)
    }
}

@Composable
private fun WelcomeStack(path: app.funlibs.app.BackStack) {
    // The welcome page is the stack's first screen; sign in and sign up are pushed on top.
    androidx.navigation3.ui.NavDisplay(
        backStack = path,
        onBack = { if (path.size > 1) path.removeAt(path.lastIndex) },
        entryDecorators = listOf(androidx.navigation3.runtime.rememberSaveableStateHolderNavEntryDecorator()),
        entryProvider = { entry ->
            androidx.navigation3.runtime.NavEntry(entry, contentKey = entry.id) {
                CompositionLocalProvider(app.funlibs.app.LocalBackStack provides path) {
                    if (entry.route is Route.Root) WelcomeContent(path) else app.funlibs.app.RouteDestination(entry.route)
                }
            }
        },
    )
}

/** Faint highlighter strokes behind the page: x, y, width, opacity. */
private val marks = listOf(
    listOf(40f, 120f, 150f, 0.1f),
    listOf(210f, 170f, 120f, 0.07f),
    listOf(-30f, 232f, 200f, 0.06f),
    listOf(150f, 292f, 90f, 0.1f),
    listOf(260f, 96f, 100f, 0.05f),
)

@Composable
private fun WelcomeContent(path: app.funlibs.app.BackStack) {
    val session = LocalSession.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }

    fun continueAsGuest() {
        busy = true
        scope.launch {
            try {
                session.signInAsGuest()
                finishAuth(router, path)
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.common.error)
            }
            busy = false
        }
    }

    DarkFunTheme {
        Box(Modifier.fillMaxSize().background(FunColors.Dark.welcomeBackground)) {
            Canvas(Modifier.fillMaxSize()) {
                marks.forEach { (x, y, w, a) ->
                    drawRoundRect(
                        color = FunColors.Marker.copy(alpha = a),
                        topLeft = Offset(x.dp.toPx(), y.dp.toPx()),
                        size = Size(w.dp.toPx(), 22.dp.toPx()),
                        cornerRadius = CornerRadius(8.dp.toPx()),
                    )
                }
            }
            Box(Modifier.fillMaxSize().safeDrawingPadding(), contentAlignment = Alignment.TopCenter) {
                Column(
                    Modifier
                        .widthIn(max = 520.dp)
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(start = 28.dp, end = 28.dp, top = 8.dp, bottom = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(20.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        LogoTile(52.dp)
                        Text("Fun Libs", fontSize = 30.sp, fontWeight = FontWeight.Black, color = Color.White)
                    }
                    Spacer(Modifier.weight(1f, fill = true).heightIn(min = 12.dp))
                    HighlightedText(
                        buildAnnotatedString {
                            append(str.welcome.fillThe + " ")
                            highlighted(FunColors.Marker) { withStyle(SpanStyle(color = FunColors.Navy)) { append(" " + str.welcome.blanks + " ") } }
                            append(str.welcome.laugh)
                        },
                        fontSize = 46.sp,
                        lineHeight = 52.sp,
                        fontWeight = FontWeight.Black,
                        color = Color.White,
                        modifier = Modifier.semantics { heading() },
                    )
                    Text(str.welcome.intro, style = FunType.title3.copy(fontWeight = FontWeight.Normal), color = FunColors.OnHero2)
                    Row(
                        Modifier.fillMaxWidth().background(Color.White.copy(alpha = 0.09f), RoundedCornerShape(20.dp)).padding(vertical = 12.dp, horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Box(Modifier.size(40.dp).background(FunColors.Marker, RoundedCornerShape(12.dp)), contentAlignment = Alignment.Center) {
                            Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(20.dp))
                        }
                        Text(
                            buildAnnotatedString {
                                withStyle(SpanStyle(fontWeight = FontWeight.Bold, color = Color.White)) { append(str.welcome.aiNew) }
                                append(" " + str.welcome.aiNewSub)
                            },
                            style = FunType.subheadline,
                            color = FunColors.OnHero2,
                        )
                    }
                    Spacer(Modifier.size(12.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        ProminentButton(str.common.createFreeAccount, onClick = { path.add(Entry(Route.CreateAccount)) })
                        AppleSignInButton(onDark = true, onSignedIn = { finishAuth(router, path) }, onError = { alert = AlertMessage.error(it, str.common.error) })
                        GoogleSignInButton(onSignedIn = { finishAuth(router, path) }, onError = { alert = AlertMessage.error(it, str.common.error) })
                        SecondaryButton(str.common.signIn, onClick = { path.add(Entry(Route.SignIn)) }, contentColor = Color.White)
                        Text(
                            if (busy) str.welcome.oneMoment else str.welcome.continueGuest,
                            style = FunType.body.copy(fontWeight = FontWeight.SemiBold, textDecoration = TextDecoration.Underline),
                            color = Color.White,
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 48.dp)
                                .clickable(enabled = !busy) { continueAsGuest() }
                                .padding(vertical = 13.dp),
                        )
                        LegalNotice(color = FunColors.OnHero2)
                    }
                }
            }
        }
    }
    FunAlert(alert) { alert = null }
}
