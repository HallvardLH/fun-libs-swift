package app.funlibs.views.play

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.outlined.CardGiftcard
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.Strings
import app.funlibs.core.common
import app.funlibs.core.counts
import app.funlibs.core.packs
import app.funlibs.game.LibEngine
import app.funlibs.models.Lib
import app.funlibs.models.PackID
import app.funlibs.services.API
import app.funlibs.services.Ads
import app.funlibs.services.BrowseCache
import app.funlibs.services.LocalLanguages
import app.funlibs.services.LocalPurchases
import app.funlibs.services.LocalStoryPasses
import app.funlibs.theme.Fun
import app.funlibs.theme.FunColors
import app.funlibs.theme.FunType
import app.funlibs.views.components.FunSheet
import app.funlibs.views.components.LibCard
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import kotlin.math.abs

/**
 * The Packs segment's state, like the iOS `PackSection`: stories unlocked for a day by an ad, a chip per pack
 * (the nearest seasonal pack first, owned packs before the rest), then the picked pack's stories. Remember it
 * with `rememberPackSection`, then put `packSection(…)` in the Play tab's LazyColumn.
 */
@Stable
class PackSectionModel {
    var picked by mutableStateOf<PackID?>(null)
    var counts by mutableStateOf<Map<PackID, Int>?>(null)
    val loader = FeedLoader<Lib> { it.id }
    var unlockedLibs by mutableStateOf<List<Lib>>(emptyList())
    var preview by mutableStateOf<Lib?>(null)
    /** The story whose rewarded ad is loading or showing. */
    var watching by mutableStateOf<Int?>(null)
    var notice by mutableStateOf<BrowseNotice?>(null)
    var now by mutableLongStateOf(System.currentTimeMillis())
    /** The picked pack's price, once the store has said. */
    var price by mutableStateOf<String?>(null)
    var buying by mutableStateOf(false)
    /** Bumped by pull to refresh. */
    var reloadToken by mutableStateOf(0)

    /** Packs with stories in the story languages: owned ones first, each group nearest season first. */
    fun released(owns: (PackID) -> Boolean): List<PackID> {
        val withStories = packOrder().filter { (counts?.get(it) ?: 0) > 0 }
        return withStories.filter(owns) + withStories.filterNot(owns)
    }

    companion object {
        /** Seasonal packs (month, day) come first when their day is near; the rest sit as if it were 60 days away. */
        private val packDates = mapOf(
            PackID.romance to (2 to 14),
            PackID.easter to (4 to 17),
            PackID.summer to (7 to 1),
            PackID.historic to (7 to 4),
            PackID.halloween to (10 to 31),
            PackID.thanksgiving to (11 to 26),
            PackID.christmas to (12 to 25),
            PackID.newyear to (12 to 31),
        )

        /** Days from now to the nearest occurrence, past or upcoming, of a month and day. */
        private fun daysToNearest(month: Int, day: Int, now: LocalDate): Long {
            val year = now.year
            return listOf(year - 1, year, year + 1).mapNotNull { runCatching { LocalDate.of(it, month, day) }.getOrNull() }
                .minOfOrNull { abs(ChronoUnit.DAYS.between(now, it)) } ?: 60
        }

        fun packOrder(now: LocalDate = LocalDate.now()): List<PackID> {
            val days = PackID.entries.map { pack -> packDates[pack]?.let { daysToNearest(it.first, it.second, now) } ?: 60L }
            // Ties keep the store's order.
            return PackID.entries.indices.sortedWith(compareBy({ days[it] }, { it })).map { PackID.entries[it] }
        }
    }
}

@Composable
fun rememberPackSection(): PackSectionModel {
    val model = remember { PackSectionModel() }
    val purchases = LocalPurchases.current
    val passes = LocalStoryPasses.current
    val languages = LocalLanguages.current.storyLanguages
    val languageKey = languages.joinToString(",") { it.code }
    val pack = model.picked ?: model.released(purchases::owns).firstOrNull()

    LaunchedEffect(languageKey, model.reloadToken) {
        if (model.reloadToken > 0) BrowseCache.clear()
        model.counts = runCatching { BrowseCache.packCounts(languages) }.getOrDefault(emptyMap())
    }
    LaunchedEffect(pack, languageKey, model.reloadToken) {
        pack ?: return@LaunchedEffect
        model.loader.load("${pack.name}|$languageKey|${model.reloadToken}") { page -> API.packLibs(pack, page, languages) }
    }
    LaunchedEffect(pack) {
        model.price = null
        if (pack == null || purchases.owns(pack)) return@LaunchedEffect
        model.price = PackActions.price(pack)
    }
    val activeIDs = passes.expires.filter { it.value > model.now }.keys.sorted()
    LaunchedEffect(activeIDs) {
        model.unlockedLibs = if (activeIDs.isEmpty()) emptyList() else runCatching { API.packLibs(activeIDs) }.getOrDefault(model.unlockedLibs)
    }
    LaunchedEffect(Unit) {
        // Keeps the hours left fresh and drops passes as they run out.
        while (true) {
            delay(60_000)
            model.now = System.currentTimeMillis()
        }
    }
    return model
}

private fun unlockedLine(lib: Lib, expires: Long?, now: Long, str: Strings): String {
    val left = ((expires ?: now) - now) / 1000
    val hours = (left / 3600).toInt()
    val time = if (hours < 1) str.packs.lessThanHour else str.packs.hours(hours)
    val free = str.packs.freeFor(time)
    val pack = lib.pack ?: return free
    return "${str.dynamic("packs.list.${pack.name}.label")} · $free"
}

/** The Packs segment's rows, for the Play tab's LazyColumn. */
fun LazyListScope.packSection(model: PackSectionModel) {
    item(key = "packs-top") { PackSectionTop(model) }
    item(key = "packs-body") { PackSectionBody(model) }
    val loader = model.loader
    items(loader.items.toList(), key = { "pack-${it.id}" }) { lib -> PackStoryRow(model, lib) }
    if (loader.isLoadingMore) {
        item(key = "packs-more") {
            Box(Modifier.feedItem().padding(vertical = 16.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Fun.colors.ink2) }
        }
    }
    item(key = "packs-sheets") { PackSectionSheets(model) }
}

/** The stories unlocked by an ad, then the pack chips. */
@Composable
private fun PackSectionTop(model: PackSectionModel) {
    val purchases = LocalPurchases.current
    val passes = LocalStoryPasses.current
    val str = LocalStrings.current
    val released = model.released(purchases::owns)
    val pack = model.picked ?: released.firstOrNull()
    // Stories unlocked by an ad, from any pack, unless their pack was bought (it shows them all anyway).
    val unlocked = model.unlockedLibs.filter { (passes.expires[it.id] ?: 0) > model.now && !(it.pack?.let(purchases::owns) ?: false) }

    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        if (unlocked.isNotEmpty()) {
            Column(Modifier.feedItem().padding(bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(str.packs.unlockedForYou, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                unlocked.forEach { lib ->
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(Modifier.padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Icon(Icons.Outlined.CardGiftcard, contentDescription = null, tint = Fun.colors.ink2, modifier = Modifier.size(16.dp))
                            Text(unlockedLine(lib, passes.expires[lib.id], model.now, str), style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2)
                        }
                        LibCard(lib, hideByline = true)
                    }
                }
            }
        }
        val chipState = rememberLazyListState()
        LazyRow(
            state = chipState,
            modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(released, key = { it.name }) { item ->
                FilterChip(
                    label = str.dynamic("packs.list.${item.name}.label"),
                    icon = if (pack != item && !purchases.owns(item)) Icons.Filled.Lock else null,
                    selected = pack == item,
                    dot = PlayPalette.dot(item),
                ) { model.picked = item }
            }
        }
        LaunchedEffect(pack, released.size) {
            val index = released.indexOf(pack)
            if (index >= 0) chipState.animateScrollToItem(maxOf(0, index - 1))
        }
        if (pack == null && model.counts == null) {
            CircularProgressIndicator(color = Fun.colors.ink2, modifier = Modifier.padding(top = 40.dp))
        }
    }
}

/** A locked pack's hero and "Peek inside", or a spinner while an owned pack loads. */
@Composable
private fun PackSectionBody(model: PackSectionModel) {
    val purchases = LocalPurchases.current
    val passes = LocalStoryPasses.current
    val str = LocalStrings.current
    val pack = model.picked ?: model.released(purchases::owns).firstOrNull() ?: return
    val loader = model.loader
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        if (purchases.owns(pack)) {
            if (loader.items.isEmpty() && (loader.isLoading || !loader.loadedOnce)) CircularProgressIndicator(color = Fun.colors.ink2)
        } else {
            val count = model.counts?.get(pack) ?: 0
            val locked = loader.items.filter { (passes.expires[it.id] ?: 0) <= model.now }
            Column(Modifier.feedItem().padding(bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                PackHero(model, pack, count)
                if (loader.isLoading && loader.items.isEmpty()) {
                    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = Fun.colors.ink2) }
                } else if (locked.isNotEmpty()) {
                    Text(str.packs.peekInside, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                }
            }
        }
    }
}

/** One story of the picked pack: a card when the pack is owned, a preview card when it isn't. */
@Composable
private fun PackStoryRow(model: PackSectionModel, lib: Lib) {
    val purchases = LocalPurchases.current
    val passes = LocalStoryPasses.current
    val pack = model.picked ?: model.released(purchases::owns).firstOrNull() ?: return
    if (purchases.owns(pack)) {
        Box(Modifier.feedItem().padding(bottom = 16.dp)) { LibCard(lib, hideByline = true) }
    } else {
        // Stories unlocked for a day are in the list at the top; the rest can only be previewed.
        val locked = model.loader.items.filter { (passes.expires[it.id] ?: 0) <= model.now }
        val index = locked.indexOfFirst { it.id == lib.id }
        if (index < 0) return
        Box(Modifier.feedItem().padding(bottom = 16.dp)) { LockedCard(model, lib, index, model.counts?.get(pack) ?: 0) }
    }
}

@Composable
private fun PackHero(model: PackSectionModel, pack: PackID, count: Int) {
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(PlayPalette.hero)) {
        // Tucked into the corner, level with the badge, so the gift stays clear of the title.
        Box(Modifier.align(Alignment.TopEnd).size(120.dp).clearAndSetSemantics { }) {
            Box(Modifier.size(120.dp).offset(x = 22.dp, y = (-28).dp).background(PlayPalette.dot(pack).copy(alpha = 0.35f), CircleShape))
            Icon(Icons.Filled.CardGiftcard, contentDescription = null, tint = FunColors.Marker, modifier = Modifier.align(Alignment.Center).offset(x = 10.dp, y = (-16).dp).size(36.dp))
        }
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                str.packs.storyPackCount(count).uppercase(),
                style = FunType.caption,
                fontWeight = FontWeight.Black,
                color = FunColors.Navy,
                modifier = Modifier.background(FunColors.Marker, CircleShape).padding(horizontal = 10.dp, vertical = 4.dp),
            )
            Text(str.dynamic("packs.list.${pack.name}.title"), style = FunType.largeTitle, color = Color.White, modifier = Modifier.padding(end = 56.dp))
            Text(str.dynamic("packs.list.${pack.name}.description"), style = FunType.callout, color = PlayPalette.onHero2)
            Button(
                onClick = { scope.launch { buy(model, pack, str) } },
                enabled = model.watching == null && !model.buying,
                modifier = Modifier.fillMaxWidth().padding(top = 4.dp).heightIn(min = 48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy),
            ) {
                if (model.buying) CircularProgressIndicator(strokeWidth = 2.dp, color = FunColors.Navy, modifier = Modifier.size(18.dp))
                else Icon(Icons.Filled.Lock, contentDescription = null, modifier = Modifier.size(18.dp))
                Text(str.packs.unlock(count, PackActions.priceArg(model.price)), fontWeight = FontWeight.Bold, modifier = Modifier.padding(start = 8.dp))
            }
        }
    }
}

private suspend fun buy(model: PackSectionModel, pack: PackID, str: Strings) {
    model.buying = true
    val (_, notice) = PackActions.buy(pack, str)
    model.buying = false
    model.notice = notice
}

@Composable
private fun LockedCard(model: PackSectionModel, lib: Lib, index: Int, count: Int) {
    val str = LocalStrings.current
    val passes = LocalStoryPasses.current
    val router = LocalRouter.current
    val scope = rememberCoroutineScope()
    val tints = PlayPalette.packPreviewTints
    val pack = lib.pack ?: model.picked ?: PackID.christmas
    val shape = RoundedCornerShape(22.dp)
    Column(Modifier.fillMaxWidth().shadow(8.dp, shape, ambientColor = Fun.colors.navy.copy(alpha = 0.3f), spotColor = Fun.colors.navy.copy(alpha = 0.3f)).clip(shape).background(Fun.colors.surface)) {
        Column(
            Modifier
                .fillMaxWidth()
                .clickable(onClickLabel = str.packs.previewTitle(lib.title)) { if (model.watching == null) model.preview = lib }
                .clearAndSetSemantics {
                    contentDescription = str.packs.previewTitle(lib.title)
                    role = Role.Button
                    onClick { if (model.watching == null) model.preview = lib; true }
                },
        ) {
            LabelledOpening(lib, Modifier.fillMaxWidth().height(150.dp).background(tints[index % tints.size]).padding(horizontal = 18.dp, vertical = 16.dp))
            Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(lib.title, style = FunType.headline, color = Fun.colors.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    Icon(Icons.Outlined.Visibility, contentDescription = null, tint = Fun.colors.ink2, modifier = Modifier.size(15.dp))
                    Text(str.packs.previewBlanks(lib.wordCount), style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2)
                }
            }
        }
        Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            // Only offered while a rewarded ad is loaded, so there's never a wait for one that doesn't come.
            if (Ads.Status.rewardedReady || model.watching == lib.id) {
                OutlinedButton(
                    onClick = { scope.launch { watchAd(model, lib, passes, str) { router.push(Route.LibById(lib.id, lib.pack)) } } },
                    enabled = !model.buying && (model.watching == null || model.watching == lib.id),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    PackActionLabel(str.packs.watchAdShort, str.packs.watchAdFree, Icons.Filled.PlayArrow, busy = model.watching == lib.id)
                }
            }
            Button(
                onClick = { scope.launch { buy(model, pack, str) } },
                enabled = model.watching == null && !model.buying,
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = FunColors.Marker, contentColor = FunColors.Navy),
            ) {
                PackActionLabel(str.packs.unlockPack, str.packs.unlockPackSub(count, PackActions.priceArg(model.price)), Icons.Filled.Lock, busy = model.buying)
            }
        }
    }
}

private suspend fun watchAd(model: PackSectionModel, lib: Lib, passes: app.funlibs.services.StoryPassStore, str: Strings, play: () -> Unit) {
    model.watching = lib.id
    val result = PackActions.watchAd(lib, passes, str, play)
    model.watching = null
    model.notice = result
}

/** The preview sheet and notices. An ad or a purchase starts only once the sheet has gone. */
@Composable
private fun PackSectionSheets(model: PackSectionModel) {
    val purchases = LocalPurchases.current
    val passes = LocalStoryPasses.current
    val router = LocalRouter.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    val pack = model.picked ?: model.released(purchases::owns).firstOrNull()
    model.preview?.let { lib ->
        PackPreviewSheet(
            lib = lib,
            pack = pack ?: lib.pack ?: PackID.christmas,
            count = pack?.let { model.counts?.get(it) } ?: 0,
            price = model.price,
            adReady = Ads.Status.rewardedReady,
            onDismiss = { model.preview = null },
            watchAd = {
                model.preview = null
                scope.launch { watchAd(model, lib, passes, str) { router.push(Route.LibById(lib.id, lib.pack)) } }
            },
            unlock = {
                model.preview = null
                val p = pack ?: return@PackPreviewSheet
                scope.launch { buy(model, p, str) }
            },
        )
    }
    BrowseNoticeDialog(model.notice) { model.notice = null }
}

/** A locked pack story's preview: its first blanks, the opening with word types, and the ways to play it. */
@Composable
private fun PackPreviewSheet(
    lib: Lib,
    pack: PackID,
    count: Int,
    price: String?,
    adReady: Boolean,
    onDismiss: () -> Unit,
    watchAd: () -> Unit,
    unlock: () -> Unit,
) {
    val str = LocalStrings.current
    // The first three word types, without repeats.
    val promptLabels = lib.prompts.take(3).map { LibEngine.displayPrompt(it.label) }.distinct()
    val tint = PlayPalette.tint(pack)
    FunSheet(onDismiss = onDismiss) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Text(lib.title, style = FunType.headline, color = Fun.colors.ink, modifier = Modifier.fillMaxWidth(), textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            Text(str.packs.packPreview(str.dynamic("packs.list.${pack.name}.label")).uppercase(), style = FunType.caption, fontWeight = FontWeight.Bold, color = Fun.colors.ink2)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    str.counts.blanks(lib.wordCount),
                    style = FunType.footnote,
                    fontWeight = FontWeight.Bold,
                    color = Fun.colors.ground,
                    modifier = Modifier.height(30.dp).background(Fun.colors.ink, CircleShape).padding(horizontal = 12.dp, vertical = 6.dp),
                )
                promptLabels.forEach { label ->
                    Text(
                        label,
                        style = FunType.footnote,
                        fontWeight = FontWeight.Bold,
                        color = Fun.colors.ink,
                        modifier = Modifier.height(30.dp).background(PlayPalette.surface2, CircleShape).border(1.dp, PlayPalette.line, CircleShape).padding(horizontal = 12.dp, vertical = 6.dp),
                    )
                }
            }
            Box(Modifier.fillMaxWidth().height(188.dp).clip(RoundedCornerShape(22.dp)).background(tint)) {
                LabelledOpening(lib, Modifier.padding(18.dp), size = 17f)
                Box(
                    Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(90.dp).background(Brush.verticalGradient(0f to tint.copy(alpha = 0f), 0.5f to tint)),
                    contentAlignment = Alignment.BottomCenter,
                ) {
                    Row(
                        Modifier.padding(bottom = 14.dp).background(Fun.colors.surface, CircleShape).padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(Icons.Filled.Lock, contentDescription = null, tint = Fun.colors.ink, modifier = Modifier.size(14.dp))
                        Text(str.packs.restInPack, style = FunType.footnote, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    }
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (adReady) {
                    app.funlibs.views.components.SecondaryButton(str.packs.watchAdStory, onClick = watchAd, icon = { Icon(Icons.Filled.PlayArrow, contentDescription = null) })
                }
                app.funlibs.views.components.ProminentButton(str.packs.unlock(count, PackActions.priceArg(price)), onClick = unlock, icon = { Icon(Icons.Filled.Lock, contentDescription = null, modifier = Modifier.size(18.dp)) })
                Text(
                    str.common.notNow,
                    style = FunType.body,
                    fontWeight = FontWeight.SemiBold,
                    color = Fun.colors.ink2,
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    modifier = Modifier.fillMaxWidth().heightIn(min = 44.dp).clickable(onClick = onDismiss).padding(vertical = 11.dp),
                )
            }
        }
    }
}
