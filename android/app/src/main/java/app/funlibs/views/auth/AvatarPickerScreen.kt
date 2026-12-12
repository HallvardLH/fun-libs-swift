package app.funlibs.views.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.rememberPop
import app.funlibs.core.LocalStrings
import app.funlibs.core.avatar
import app.funlibs.core.common
import app.funlibs.services.API
import app.funlibs.services.AvatarSpec
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.AvatarView
import app.funlibs.views.components.BottomBar
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import app.funlibs.views.components.avatarIcon
import app.funlibs.views.components.hexColor
import kotlinx.coroutines.launch

/** Pick a colour and a symbol for the profile picture. Like the iOS `AvatarPickerScreen`. */
@Composable
fun AvatarPickerScreen() {
    val session = LocalSession.current
    val str = LocalStrings.current
    val pop = rememberPop()
    val scope = rememberCoroutineScope()
    var spec by remember { mutableStateOf<AvatarSpec?>(null) }
    var busy by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    val name = session.metadataUsername ?: session.profile?.username ?: str.common.you
    val current = spec ?: session.metadataAvatar

    fun save() {
        val userID = session.userID ?: return
        if (busy) return
        val chosen = current
        busy = true
        scope.launch {
            try {
                API.updateAvatar(userID, chosen.encoded)
                session.loadProfile()
                busy = false
                pop()
            } catch (e: Exception) {
                busy = false
                alert = AlertMessage.error(e, str.avatar.couldntUpdate)
            }
        }
    }

    FunScreen(
        str.avatar.title,
        bottomBar = {
            BottomBar {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SecondaryButton(str.common.cancel, onClick = pop, modifier = Modifier.weight(1f))
                    ProminentButton(str.avatar.save, onClick = ::save, busy = busy, modifier = Modifier.weight(1f))
                }
            }
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
            Column(
                Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 16.dp),
                verticalArrangement = Arrangement.spacedBy(22.dp),
            ) {
                Box(
                    Modifier.fillMaxWidth().background(Fun.colors.tealTint, RoundedCornerShape(28.dp)).padding(vertical = 18.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    AvatarView(name, current, size = 120.dp, ring = Fun.colors.surface)
                }
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(str.avatar.colour, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    SevenGrid(AvatarSpec.colors.size) { i, size ->
                        val color = AvatarSpec.colors[i]
                        val on = current.color == color
                        Box(
                            Modifier
                                .size(size)
                                .background(hexColor(color), CircleShape)
                                .then(if (on) Modifier.border(3.dp, Fun.colors.ink, CircleShape) else Modifier)
                                .clickable { spec = AvatarSpec(color, current.symbol) }
                                .semantics {
                                    contentDescription = str.avatar.colourN(i + 1)
                                    selected = on
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            if (on) Icon(Icons.Filled.Check, contentDescription = null, tint = FunColors.Navy, modifier = Modifier.size(18.dp))
                        }
                    }
                }
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(str.avatar.symbol, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    SevenGrid(AvatarSpec.symbols.size) { i, size ->
                        val symbol = AvatarSpec.symbols[i]
                        val on = current.symbol == symbol
                        Box(
                            Modifier
                                .size(size)
                                .background(Fun.colors.surface, RoundedCornerShape(16.dp))
                                .border(if (on) 2.5.dp else 1.5.dp, if (on) Fun.colors.ink else Fun.colors.line, RoundedCornerShape(16.dp))
                                .clickable { spec = AvatarSpec(current.color, symbol) }
                                .semantics {
                                    contentDescription = str.dynamic("avatar.symbols.$symbol")
                                    selected = on
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            val icon = avatarIcon(symbol)
                            if (icon != null) Icon(icon, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(22.dp))
                            else Text(name.take(1).uppercase(), fontSize = 22.sp, fontWeight = FontWeight.Black, color = Fun.colors.ink)
                        }
                    }
                }
            }
        }
    }
    FunAlert(alert) { alert = null }
}

/** Seven square cells per row, like the iOS seven-column grid. */
@Composable
private fun SevenGrid(count: Int, cell: @Composable (Int, Dp) -> Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val spacing = 10.dp
        val size = (maxWidth - spacing * 6) / 7
        FlowRow(horizontalArrangement = Arrangement.spacedBy(spacing), verticalArrangement = Arrangement.spacedBy(spacing), maxItemsInEachRow = 7) {
            repeat(count) { cell(it, size) }
        }
    }
}
