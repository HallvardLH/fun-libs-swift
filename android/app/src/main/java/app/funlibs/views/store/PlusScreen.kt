package app.funlibs.views.store

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.rememberPop
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.plus
import app.funlibs.core.store
import app.funlibs.services.Config
import app.funlibs.services.LocalPurchases
import app.funlibs.services.PurchaseNotice
import app.funlibs.services.PurchaseService
import app.funlibs.services.PurchaseService.Products
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.auth.rememberOpenExternal
import app.funlibs.views.auth.rememberParentalGate
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import app.funlibs.views.play.PlayPalette
import kotlinx.coroutines.launch

private enum class Plan { yearly, monthly }

/** Shows a purchase notice as a dialog. */
@Composable
fun PurchaseNoticeDialog(notice: PurchaseNotice?, onClose: () -> Unit) {
    FunAlert(notice?.let { AlertMessage(it.title, it.message) }, onClose)
}

/**
 * The Fun Libs Plus subscription, like the iOS `PlusScreen`: what it includes, monthly or yearly, and how to
 * manage it.
 */
@Composable
fun PlusScreen() {
    val str = LocalStrings.current
    val purchases = LocalPurchases.current
    val scope = rememberCoroutineScope()
    val gate = rememberParentalGate()
    val openExternal = rememberOpenExternal()
    val pop = rememberPop()
    var plan by remember { mutableStateOf(Plan.yearly) }
    // Null while loading; a product missing from the result isn't sold on this store yet.
    var prices by remember { mutableStateOf<Map<String, String>?>(null) }
    var busy by remember { mutableStateOf(false) }
    var notice by remember { mutableStateOf<PurchaseNotice?>(null) }

    fun product(p: Plan) = if (p == Plan.yearly) Products.plusYearly else Products.plusMonthly
    fun price(p: Plan) = prices?.let { it[product(p)] ?: "" } ?: "…"
    val available = prices?.let { !it[product(plan)].isNullOrEmpty() } ?: true

    LaunchedEffect(Unit) { prices = PurchaseService.prices(listOf(Products.plusYearly, Products.plusMonthly)) }

    fun subscribe() {
        val id = product(plan)
        gate.ask {
            busy = true
            scope.launch {
                val result = PurchaseService.buy(id)
                busy = false
                notice = result.notice(str)
            }
        }
    }

    Column(Modifier.fillMaxSize().background(Fun.colors.ground).verticalScroll(rememberScrollState()), horizontalAlignment = Alignment.CenterHorizontally) {
        // The hero runs up behind the status bar.
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(bottomStart = 32.dp, bottomEnd = 32.dp))) {
            HeroBackground(listOf(HeroMark(250, 70, 140, 0.08f), HeroMark(290, 100, 80, 0.45f)), markHeight = 16.dp)
            Column(Modifier.fillMaxWidth().statusBarsPadding()) {
                IconButton(onClick = pop, modifier = Modifier.padding(4.dp)) { Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = str.common.back, tint = Color.White) }
                Column(
                    Modifier.align(Alignment.CenterHorizontally).widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 26.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    StoreEyebrow("Fun Libs Plus", Icons.Filled.AutoAwesome)
                    Text(if (purchases.plus) str.plus.youHave else str.plus.neverRunOut, fontSize = 36.sp, lineHeight = 40.sp, fontWeight = FontWeight.Black, color = Color.White, modifier = Modifier.semantics { heading() })
                }
            }
        }
        Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val icons = listOf(Icons.Filled.AutoAwesome to PlayPalette.lemon, Icons.Filled.CardGiftcard to PlayPalette.sky, Icons.Filled.Block to PlayPalette.mint)
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                plusBenefits(str).forEachIndexed { i, (title, body) ->
                    val (icon, tint) = icons[minOf(i, icons.size - 1)]
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Box(Modifier.size(40.dp).background(tint, RoundedCornerShape(13.dp)), contentAlignment = Alignment.Center) {
                            Icon(icon, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(20.dp))
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
                            Text(title, style = FunType.headline, color = Fun.colors.ink)
                            Text(body, style = FunType.subheadline, color = Fun.colors.ink2)
                        }
                    }
                }
            }
            if (purchases.plus) {
                SecondaryButton(str.plus.manage, onClick = { PurchaseService.manageSubscription(str)?.let { notice = it } }, icon = { Icon(Icons.Filled.WorkspacePremium, null) })
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    PlanOption(str.plus.yearly, if (price(Plan.yearly).isEmpty()) str.plus.billedYearly else str.plus.perYear(price(Plan.yearly)), str.store.bestValue, plan == Plan.yearly) { plan = Plan.yearly }
                    PlanOption(str.plus.monthly, if (price(Plan.monthly).isEmpty()) str.plus.billedMonthly else str.plus.perMonth(price(Plan.monthly)), null, plan == Plan.monthly) { plan = Plan.monthly }
                }
                ProminentButton(if (available) str.plus.start else str.plus.notAvailableYet, onClick = ::subscribe, enabled = available, busy = busy)
                Text(str.plus.renews(true), style = FunType.caption, color = Fun.colors.ink2, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                FooterLink(str.common.restorePurchases) { gate.ask { scope.launch { notice = PurchaseService.restore(str) } } }
                FooterLink(str.plus.terms) { openExternal(Config.termsURL) }
                FooterLink(str.plus.privacy) { openExternal(Config.privacyURL) }
            }
        }
    }
    PurchaseNoticeDialog(notice) { notice = null }
}

/** One plan in the radio group. */
@Composable
private fun PlanOption(title: String, subtitle: String, badge: String?, selected: Boolean, onClick: () -> Unit) {
    val shape = RoundedCornerShape(20.dp)
    Row(
        Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(Fun.colors.surface)
            .border(if (selected) 2.dp else 1.dp, if (selected) Fun.colors.ink else Fun.colors.line, shape)
            .selectable(selected = selected, role = Role.RadioButton, onClick = onClick)
            .padding(vertical = 14.dp, horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Box(Modifier.size(22.dp).border(2.dp, if (selected) Fun.colors.ink else Fun.colors.ink3, CircleShape), contentAlignment = Alignment.Center) {
            if (selected) Box(Modifier.size(10.dp).background(Fun.colors.ink, CircleShape))
        }
        Column(Modifier.weight(1f)) {
            Text(title, style = FunType.headline, color = Fun.colors.ink)
            Text(subtitle, style = FunType.footnote, color = Fun.colors.ink2)
        }
        if (badge != null) {
            Text(badge.uppercase(), style = FunType.caption, fontWeight = FontWeight.Black, color = FunColors.Navy, modifier = Modifier.background(FunColors.Marker, CircleShape).padding(horizontal = 10.dp, vertical = 4.dp))
        }
    }
}

@Composable
private fun FooterLink(label: String, onClick: () -> Unit) {
    Box(Modifier.heightIn(min = 44.dp).clickable(role = Role.Button, onClick = onClick).padding(horizontal = 10.dp), contentAlignment = Alignment.Center) {
        Text(label, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
    }
}
