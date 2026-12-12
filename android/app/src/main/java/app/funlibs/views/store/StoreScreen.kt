package app.funlibs.views.store

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.app.LocalRouter
import app.funlibs.app.MainTab
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.counts
import app.funlibs.core.packs
import app.funlibs.core.store
import app.funlibs.models.PackID
import app.funlibs.services.BrowseCache
import app.funlibs.services.LocalAge
import app.funlibs.services.LocalLanguages
import app.funlibs.services.LocalPurchases
import app.funlibs.services.PurchaseNotice
import app.funlibs.services.PurchaseService
import app.funlibs.services.PurchaseService.Products
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.auth.rememberParentalGate
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import app.funlibs.views.play.PlayPalette
import kotlinx.coroutines.launch

/**
 * The store, like the iOS `StoreScreen`: Fun Libs Plus, the everything bundle, "Remove ads" and the story packs,
 * with prices from RevenueCat. Kids mode sells packs and "Remove ads", but not the AI subscription, and a grown-up
 * has to answer before anything is bought or restored.
 */
@Composable
fun StoreScreen() {
    val str = LocalStrings.current
    val purchases = LocalPurchases.current
    val age = LocalAge.current
    val languages = LocalLanguages.current
    val router = LocalRouter.current
    val scope = rememberCoroutineScope()
    val gate = rememberParentalGate()
    // Stories per pack in the story languages. Packs show up once their stories are in the database.
    var counts by remember { mutableStateOf<Map<PackID, Int>>(emptyMap()) }
    // Null while loading; a product missing from the result isn't sold on this store yet.
    var prices by remember { mutableStateOf<Map<String, String>?>(null) }
    var busy by remember { mutableStateOf<String?>(null) }
    var notice by remember { mutableStateOf<PurchaseNotice?>(null) }

    val released = PackID.entries.filter { (counts[it] ?: 0) > 0 }
    val totalStories = PackID.entries.sumOf { counts[it] ?: 0 }
    val ownsEverything = purchases.adsRemoved && released.all { it in purchases.ownedPacks }

    fun price(id: String) = prices?.let { it[id] ?: "" } ?: "…"
    // False once prices have loaded and the store doesn't offer this product.
    fun available(id: String) = prices?.let { !it[id].isNullOrEmpty() } ?: true
    fun buyLabel(id: String) = if (!available(id)) str.store.notAvailable else price(id).ifEmpty { str.store.buy }

    fun purchase(id: String) = gate.ask {
        busy = id
        scope.launch {
            val result = PurchaseService.buy(id)
            busy = null
            notice = result.notice(str)
        }
    }

    LaunchedEffect(Unit) { prices = PurchaseService.prices(listOf(Products.everything, Products.removeAds) + PackID.entries.map { Products.pack(it) }) }
    LaunchedEffect(languages.storyLanguages) { runCatching { BrowseCache.packCounts(languages.storyLanguages) }.getOrNull()?.let { counts = it } }

    FunScreen(str.store.title) { padding ->
        Box(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()), contentAlignment = Alignment.TopCenter) {
            Column(Modifier.widthIn(max = 560.dp).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                if (!age.isKid) {
                    if (purchases.plus) {
                        Row(
                            Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(24.dp)).padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Box(Modifier.size(48.dp).background(FunColors.Marker, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                                Icon(Icons.Filled.AutoAwesome, contentDescription = null, tint = FunColors.Navy)
                            }
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text("Fun Libs Plus", style = FunType.headline, color = Fun.colors.ink)
                                Text(str.store.plusActive(PurchaseService.plusAILimit), style = FunType.footnote, color = Fun.colors.ink2)
                            }
                            OutlinedButton(onClick = { PurchaseService.manageSubscription(str)?.let { notice = it } }) { Text(str.store.manage, color = Fun.colors.ink) }
                        }
                    } else {
                        PlusCard()
                    }
                }
                if (!ownsEverything) {
                    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp))) {
                        HeroBackground(listOf(HeroMark(200, 20, 140, 0.16f), HeroMark(240, 54, 100, 0.1f), HeroMark(180, 88, 160, 0.07f)))
                        Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            StoreEyebrow(str.store.bestValue, Icons.Filled.WorkspacePremium)
                            Text(str.store.bundle, fontSize = 30.sp, lineHeight = 34.sp, fontWeight = FontWeight.Black, color = Color.White)
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                StoreCheck(str.store.noAdsEver)
                                StoreCheck(if (released.isEmpty()) str.store.everyPack else str.store.allPacks(released.size, totalStories))
                            }
                            val sellable = available(Products.everything)
                            ProminentButton(
                                if (sellable) str.store.getEverything(price(Products.everything)) else str.store.comingSoon,
                                onClick = { purchase(Products.everything) },
                                enabled = sellable && busy == null,
                                busy = busy == Products.everything,
                                modifier = Modifier.padding(top = 4.dp),
                            )
                        }
                    }
                }
                // Remove ads
                Row(
                    Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(24.dp)).padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Box(Modifier.size(48.dp).background(Fun.colors.dangerBackground, RoundedCornerShape(16.dp)), contentAlignment = Alignment.Center) {
                        Icon(Icons.Filled.Block, contentDescription = null, tint = Fun.colors.danger)
                    }
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(str.store.removeAds, style = FunType.headline, color = Fun.colors.ink)
                        Text(str.store.removeAdsSub, style = FunType.footnote, color = Fun.colors.ink2)
                    }
                    if (purchases.adsRemoved) OwnedBadge()
                    else BuyButton(buyLabel(Products.removeAds), busy == Products.removeAds, prominent = true, enabled = available(Products.removeAds) && busy == null) { purchase(Products.removeAds) }
                }
                Text(str.store.storyPacks, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink, modifier = Modifier.padding(top = 8.dp).semantics { heading() })
                Column(Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(24.dp)).padding(horizontal = 14.dp, vertical = 4.dp)) {
                    released.forEachIndexed { i, pack ->
                        if (i > 0) HorizontalDivider(color = Fun.colors.line)
                        Row(Modifier.fillMaxWidth().heightIn(min = 64.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(
                                Modifier
                                    .weight(1f)
                                    .clickable {
                                        router.openPack = pack
                                        router.go(MainTab.play)
                                    }
                                    .padding(vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp),
                            ) {
                                Box(Modifier.size(42.dp).background(StorePalette.tint(pack), RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) {
                                    Icon(Icons.Filled.CardGiftcard, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(20.dp))
                                }
                                Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                                    Text(str.dynamic("packs.list.${pack.name}.title"), style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                                    val n = counts[pack] ?: 0
                                    Text(if (n > 0) str.counts.stories(n) else str.packs.storyPack, style = FunType.footnote, color = Fun.colors.ink2)
                                }
                            }
                            if (pack in purchases.ownedPacks) {
                                OwnedBadge()
                            } else {
                                val product = Products.pack(pack)
                                BuyButton(buyLabel(product), busy == product, prominent = false, enabled = available(product) && busy == null) { purchase(product) }
                            }
                        }
                    }
                }
                SecondaryButton(str.common.restorePurchases, onClick = { gate.ask { scope.launch { notice = PurchaseService.restore(str) } } }, icon = { Icon(Icons.Filled.Refresh, null) })
            }
        }
    }
    PurchaseNoticeDialog(notice) { notice = null }
}

/** "Owned", in place of a buy button. */
@Composable
private fun OwnedBadge() {
    val str = LocalStrings.current
    Row(
        Modifier.height(40.dp).background(PlayPalette.surface2, CircleShape).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Icon(Icons.Filled.Check, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(16.dp))
        Text(str.store.owned, style = FunType.subheadline, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
    }
}

/** A price button that shows a spinner while its purchase runs. */
@Composable
private fun BuyButton(label: String, busy: Boolean, prominent: Boolean, enabled: Boolean, onClick: () -> Unit) {
    val content = @Composable {
        Box(contentAlignment = Alignment.Center) {
            Text(label, style = FunType.subheadline, fontWeight = FontWeight.Bold, maxLines = 1, color = if (busy) Color.Transparent else Color.Unspecified)
            if (busy) CircularProgressIndicator(strokeWidth = 2.dp, modifier = Modifier.size(18.dp))
        }
    }
    if (prominent) {
        Button(onClick = onClick, enabled = enabled, colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy)) { content() }
    } else {
        OutlinedButton(onClick = onClick, enabled = enabled) { content() }
    }
}
