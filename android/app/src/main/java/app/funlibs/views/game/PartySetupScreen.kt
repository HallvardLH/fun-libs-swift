package app.funlibs.views.game

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.GameMode
import app.funlibs.app.LocalRouter
import app.funlibs.app.PartyConfig
import app.funlibs.app.Player
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.party
import app.funlibs.models.Lib
import app.funlibs.services.AvatarSpec
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.AvatarView
import app.funlibs.views.components.FunScreen
import app.funlibs.views.play.PlayPalette

/** The party player colours, the same as iOS `PartySetupScreen.colors`. */
val partyColors = listOf("#FF9E7A", "#8FB8FF", "#6FD3C1", "#C9A7FF", "#FFD84D", "#FF8FB1", "#9BE07A", "#FFC46B")
const val partyMaxPlayers = 8
const val partyMaxNameLength = 20

/**
 * Party setup, like the iOS `PartySetupScreen`: who's playing (each with a colour) and how many words each
 * player writes before passing the phone.
 */
@Composable
fun PartySetupScreen(lib: Lib) {
    val router = LocalRouter.current
    val session = LocalSession.current
    val str = LocalStrings.current
    var players by remember { mutableStateOf(listOf<Player>()) }
    var name by rememberSaveable { mutableStateOf("") }
    var wordsPerTurn by rememberSaveable { mutableIntStateOf(1) }
    var loaded by rememberSaveable { mutableStateOf(false) }
    var toast by remember { mutableStateOf<String?>(null) }
    val nameFocus = remember { FocusRequester() }

    // The last party's players, or just the signed-in user.
    LaunchedEffect(Unit) {
        if (loaded) return@LaunchedEffect
        loaded = true
        val last = PartyMemory.last
        if (last != null && last.players.isNotEmpty()) {
            players = last.players
            wordsPerTurn = last.wordsPerTurn.coerceIn(1, 3)
        } else {
            val me = session.metadataUsername
            if (!me.isNullOrEmpty()) players = listOf(Player(me, partyColors[0]))
        }
    }

    fun add() {
        val n = name.trim()
        if (n.isEmpty()) return
        if (players.size >= partyMaxPlayers) {
            toast = str.party.upTo(partyMaxPlayers)
            return
        }
        if (players.any { it.name.lowercase() == n.lowercase() }) {
            toast = str.party.nameTaken
            return
        }
        val used = players.map { it.color }.toSet()
        val color = partyColors.firstOrNull { it !in used } ?: AvatarSpec.colors[players.size % AvatarSpec.colors.size]
        players = players + Player(n, color)
        name = ""
        runCatching { nameFocus.requestFocus() }
    }

    fun startParty() {
        if (players.size < 2) {
            toast = str.party.addTwo
            return
        }
        val config = PartyConfig(players, wordsPerTurn)
        PartyMemory.remember(config)
        router.replaceTop(Route.Play(lib, GameMode.party, config))
    }

    Box(Modifier.fillMaxSize()) {
        FunScreen(
            str.party.title,
            bottomBar = {
                // The name field, Add and Start sit above the keyboard.
                Box(Modifier.fillMaxWidth().background(Fun.colors.ground).imePadding().navigationBarsPadding(), contentAlignment = Alignment.Center) {
                    Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                Modifier.weight(1f).height(52.dp).background(Fun.colors.surface, RoundedCornerShape(16.dp)).border(1.5.dp, PlayPalette.line, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp),
                                contentAlignment = Alignment.CenterStart,
                            ) {
                                if (name.isEmpty()) Text(str.party.addPlayer, style = FunType.body, color = Fun.colors.ink3)
                                BasicTextField(
                                    value = name,
                                    onValueChange = { name = it.take(partyMaxNameLength) },
                                    singleLine = true,
                                    textStyle = FunType.body.copy(color = Fun.colors.ink),
                                    cursorBrush = SolidColor(Fun.colors.ink),
                                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
                                    keyboardActions = KeyboardActions(onDone = { add() }),
                                    modifier = Modifier.fillMaxWidth().focusRequester(nameFocus).semantics { contentDescription = str.party.playerName },
                                )
                            }
                            Button(
                                onClick = ::add,
                                modifier = Modifier.heightIn(min = 52.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = FunColors.Navy, contentColor = Color.White),
                            ) {
                                Icon(Icons.Filled.Add, contentDescription = null)
                                Text(str.party.add, fontWeight = FontWeight.Bold, modifier = Modifier.padding(start = 4.dp))
                            }
                        }
                        Button(
                            onClick = ::startParty,
                            enabled = players.size >= 2,
                            modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy),
                        ) {
                            Text(if (players.size >= 2) str.party.start(players[0].name) else str.party.addTwo, style = FunType.headline, fontWeight = FontWeight.Bold)
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, contentDescription = null, modifier = Modifier.padding(start = 6.dp))
                        }
                    }
                }
            },
        ) { padding ->
            Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
                Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(str.party.heading, fontSize = 32.sp, lineHeight = 38.sp, fontWeight = FontWeight.Bold, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                        Text(str.party.intro, style = FunType.subheadline, color = Fun.colors.ink2)
                    }
                    Row(
                        Modifier.fillMaxWidth().background(PlayPalette.tint(lib.id), RoundedCornerShape(18.dp)).padding(vertical = 12.dp, horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(Icons.AutoMirrored.Outlined.MenuBook, contentDescription = null, tint = Fun.colors.ink)
                        Text(str.party.storyWords(lib.title, lib.prompts.size), style = FunType.subheadline, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Text(str.party.players, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    if (players.isNotEmpty()) {
                        val shape = RoundedCornerShape(24.dp)
                        Column(
                            Modifier.fillMaxWidth().shadow(8.dp, shape, ambientColor = FunColors.Navy.copy(alpha = 0.3f), spotColor = FunColors.Navy.copy(alpha = 0.3f)).background(Fun.colors.surface, shape).animateContentSize().padding(horizontal = 14.dp, vertical = 2.dp),
                        ) {
                            players.forEachIndexed { i, player ->
                                if (i > 0) HorizontalDivider(color = PlayPalette.line)
                                Row(Modifier.fillMaxWidth().heightIn(min = 60.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                    Text("${i + 1}", fontSize = 15.sp, fontWeight = FontWeight.Black, color = Fun.colors.ink3, modifier = Modifier.width(22.dp))
                                    AvatarView(player.name, AvatarSpec(player.color, "initial"), size = 40.dp)
                                    Text(player.name, style = FunType.body, fontWeight = FontWeight.Bold, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                                    IconButton(onClick = { players = players - player }) {
                                        Icon(Icons.Filled.Close, contentDescription = str.party.remove(player.name), tint = Fun.colors.ink2)
                                    }
                                }
                            }
                        }
                    }
                    Text(str.party.wordsPerTurn, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    SingleChoiceSegmentedButtonRow(Modifier.fillMaxWidth()) {
                        (1..3).forEachIndexed { i, n ->
                            SegmentedButton(
                                selected = wordsPerTurn == n,
                                onClick = { wordsPerTurn = n },
                                shape = SegmentedButtonDefaults.itemShape(i, 3),
                            ) { Text("$n") }
                        }
                    }
                }
            }
        }
        GameToast(toast) { toast = null }
    }
}
