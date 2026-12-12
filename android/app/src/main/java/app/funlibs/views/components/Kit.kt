package app.funlibs.views.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LargeTopAppBar
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SheetState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalBackStack
import app.funlibs.app.rememberPop
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType

// The shared building blocks of every screen: buttons, the top bar, sheets and alerts.
// The iOS app's Liquid Glass controls map to Material 3 Expressive ones here (platform difference, same role).

/** The main action: highlighter yellow with navy text (iOS `.glassProminent` tinted `marker`). */
@Composable
fun ProminentButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    busy: Boolean = false,
    icon: (@Composable () -> Unit)? = null,
) {
    Button(
        onClick = onClick,
        enabled = enabled && !busy,
        modifier = modifier.fillMaxWidth().heightIn(min = 52.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = Fun.colors.marker,
            contentColor = Fun.colors.navy,
            disabledContainerColor = Fun.colors.marker.copy(alpha = 0.45f),
            disabledContentColor = Fun.colors.navy.copy(alpha = 0.6f),
        ),
    ) {
        Box(contentAlignment = Alignment.Center) {
            androidx.compose.foundation.layout.Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp),
                modifier = Modifier.then(if (busy) Modifier.padding(0.dp) else Modifier),
            ) {
                icon?.invoke()
                Text(text, style = FunType.headline, color = if (busy) Color.Transparent else Fun.colors.navy, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            }
            if (busy) CircularProgressIndicator(color = Fun.colors.navy, strokeWidth = 2.dp, modifier = Modifier.size(22.dp))
        }
    }
}

/** A secondary action (iOS `.glass`): a quiet outlined capsule. */
@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    contentColor: Color = Fun.colors.ink,
    icon: (@Composable () -> Unit)? = null,
) {
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.fillMaxWidth().heightIn(min = 52.dp),
        border = BorderStroke(1.5.dp, Fun.colors.line),
        colors = ButtonDefaults.outlinedButtonColors(containerColor = Fun.colors.surface.copy(alpha = if (Fun.colors.isDark) 0.6f else 1f), contentColor = contentColor),
    ) {
        androidx.compose.foundation.layout.Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp)) {
            icon?.invoke()
            Text(text, style = FunType.headline, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

/** A destructive confirmation button. */
@Composable
fun DangerButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, busy: Boolean = false) {
    Button(
        onClick = onClick,
        enabled = enabled && !busy,
        modifier = modifier.fillMaxWidth().heightIn(min = 52.dp),
        colors = ButtonDefaults.buttonColors(containerColor = Fun.colors.dangerButton, contentColor = Color.White),
    ) {
        if (busy) CircularProgressIndicator(color = Color.White, strokeWidth = 2.dp, modifier = Modifier.size(22.dp))
        else Text(text, style = FunType.headline)
    }
}

/**
 * A screen with a top bar: a large title that collapses on scroll (iOS large navigation title) or a small one,
 * a back arrow when there is a screen to go back to, and actions on the right.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FunScreen(
    title: String,
    modifier: Modifier = Modifier,
    large: Boolean = false,
    showTitle: Boolean = true,
    onBack: (() -> Unit)? = null,
    actions: @Composable RowScope.() -> Unit = {},
    bottomBar: @Composable () -> Unit = {},
    floating: @Composable () -> Unit = {},
    content: @Composable (PaddingValues) -> Unit,
) {
    val stack = LocalBackStack.current
    val pop = rememberPop()
    val canGoBack = onBack != null || (stack?.size ?: 0) > 1
    val str = LocalStrings.current
    val colors = TopAppBarDefaults.topAppBarColors(
        containerColor = Fun.colors.ground,
        scrolledContainerColor = Fun.colors.ground,
        titleContentColor = Fun.colors.ink,
        navigationIconContentColor = Fun.colors.ink,
        actionIconContentColor = Fun.colors.ink,
    )
    val navigation: @Composable () -> Unit = {
        if (canGoBack) {
            IconButton(onClick = { (onBack ?: pop)() }) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = str.common.back)
            }
        }
    }
    val scroll = if (large) TopAppBarDefaults.exitUntilCollapsedScrollBehavior() else TopAppBarDefaults.pinnedScrollBehavior()
    Scaffold(
        modifier = modifier.nestedScroll(scroll.nestedScrollConnection),
        containerColor = Fun.colors.ground,
        contentWindowInsets = WindowInsets(0, 0, 0, 0),
        topBar = {
            if (large) {
                LargeTopAppBar(
                    title = { Text(if (showTitle) title else "", fontWeight = FontWeight.Black, maxLines = 2, overflow = TextOverflow.Ellipsis) },
                    navigationIcon = navigation,
                    actions = actions,
                    colors = colors,
                    scrollBehavior = scroll,
                )
            } else {
                TopAppBar(
                    title = { Text(if (showTitle) title else "", style = FunType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    navigationIcon = navigation,
                    actions = actions,
                    colors = colors,
                    scrollBehavior = scroll,
                )
            }
        },
        bottomBar = bottomBar,
        floatingActionButton = floating,
    ) { padding -> content(padding) }
}

/** A scrolling column of content, centred and at most `maxWidth` wide (forms on tablets). */
@Composable
fun FormColumn(
    padding: PaddingValues,
    modifier: Modifier = Modifier,
    maxWidth: Dp = 520.dp,
    spacing: Dp = 14.dp,
    contentPadding: Dp = 24.dp,
    content: @Composable ColumnScope.() -> Unit,
) {
    Box(
        modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            Modifier.widthIn(max = maxWidth).fillMaxWidth().padding(contentPadding).navigationBarsPadding(),
            verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(spacing),
            content = content,
        )
    }
}

/** A sheet that sizes to its content (iOS `fittedSheet`). */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FunSheet(
    onDismiss: () -> Unit,
    content: @Composable ColumnScope.() -> Unit,
) {
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Fun.colors.ground,
        contentColor = Fun.colors.ink,
    ) {
        Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(bottom = 8.dp), content = content)
    }
}

/** A message for `FunAlert`: a title, an optional message, and what to do once it's closed (iOS `AuthAlertMessage`). */
data class AlertMessage(val title: String, val message: String? = null, val onDismiss: (() -> Unit)? = null) {
    companion object {
        /** The error's own message under a title (default "Error"). */
        fun error(error: Throwable, title: String) = AlertMessage(title, error.message)
    }
}

/** Shows an `AlertMessage` with an OK button, then runs its `onDismiss`. */
@Composable
fun FunAlert(alert: AlertMessage?, onClose: () -> Unit) {
    if (alert == null) return
    val close: () -> Unit = {
        onClose()
        alert.onDismiss?.invoke()
    }
    AlertDialog(
        onDismissRequest = close,
        confirmButton = { TextButton(onClick = close) { Text("OK", color = Fun.colors.ink, fontWeight = FontWeight.Bold) } },
        title = { Text(alert.title) },
        text = alert.message?.let { { Text(it) } },
        containerColor = Fun.colors.surface,
        titleContentColor = Fun.colors.ink,
        textContentColor = Fun.colors.ink2,
    )
}

/** A yes/no question (iOS `.alert` with a cancel and a confirm button). */
@Composable
fun ConfirmDialog(
    title: String,
    message: String?,
    confirm: String,
    cancel: String,
    destructive: Boolean = false,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        confirmButton = {
            TextButton(onClick = {
                onDismiss()
                onConfirm()
            }) { Text(confirm, color = if (destructive) Fun.colors.danger else Fun.colors.ink, fontWeight = FontWeight.Bold) }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text(cancel, color = Fun.colors.ink) } },
        title = { Text(title) },
        text = message?.let { { Text(it) } },
        containerColor = Fun.colors.surface,
        titleContentColor = Fun.colors.ink,
        textContentColor = Fun.colors.ink2,
    )
}

/** A round icon in a tinted circle, for list rows and empty states. */
@Composable
fun IconCircle(size: Dp, background: Color, content: @Composable () -> Unit) {
    Box(Modifier.size(size).background(background, CircleShape), contentAlignment = Alignment.Center) { content() }
}

/** A card on the ground colour: the surface colour with rounded corners. */
fun Modifier.card(radius: Dp = 20.dp, color: Color? = null): Modifier = this.then(
    Modifier.background(color ?: Color.Unspecified, RoundedCornerShape(radius)),
)

@Composable
fun Modifier.surfaceCard(radius: Dp = 20.dp): Modifier = this.background(Fun.colors.surface, RoundedCornerShape(radius))

@Composable
fun VSpace(height: Dp) = Spacer(Modifier.size(height))

/** A screen-filling message for empty or failed lists (iOS `ContentUnavailableView`). */
@Composable
fun EmptyState(
    title: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector? = null,
    description: String? = null,
    modifier: Modifier = Modifier,
    action: (@Composable () -> Unit)? = null,
) {
    Column(
        modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 48.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(10.dp),
    ) {
        if (icon != null) Icon(icon, contentDescription = null, tint = Fun.colors.ink3, modifier = Modifier.size(44.dp))
        Text(title, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        if (description != null) Text(description, style = FunType.subheadline, color = Fun.colors.ink2, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        if (action != null) Box(Modifier.padding(top = 6.dp)) { action() }
    }
}

/** A centred spinner that fills its space. */
@Composable
fun LoadingBox(modifier: Modifier = Modifier) {
    Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        CircularProgressIndicator(color = Fun.colors.ink2)
    }
}

/** Two buttons side by side in a bar under the content (iOS `safeAreaInset(edge: .bottom)` with a glass container). */
@Composable
fun BottomBar(maxWidth: Dp = 520.dp, content: @Composable ColumnScope.() -> Unit) {
    Box(Modifier.fillMaxWidth().background(Fun.colors.ground), contentAlignment = Alignment.Center) {
        Column(
            Modifier.widthIn(max = maxWidth).fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 16.dp).navigationBarsPadding(),
            verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp),
            content = content,
        )
    }
}

/** A grouped list section on the card colour (iOS `Section` in an inset grouped `List`/`Form`). */
@Composable
fun ListSection(
    title: String? = null,
    footer: (@Composable () -> Unit)? = null,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    Column(modifier.fillMaxWidth().padding(vertical = 8.dp)) {
        if (title != null) {
            Text(title, style = FunType.footnote, fontWeight = FontWeight.SemiBold, color = Fun.colors.ink2, modifier = Modifier.padding(start = 16.dp, bottom = 6.dp))
        }
        Column(Modifier.fillMaxWidth().background(Fun.colors.surface, RoundedCornerShape(16.dp)).padding(vertical = 4.dp), content = content)
        if (footer != null) {
            Box(Modifier.padding(start = 16.dp, end = 16.dp, top = 6.dp)) { footer() }
        }
    }
}

/** A tappable row in a `ListSection`, with an optional icon and a check or trailing content. */
@Composable
fun ListRow(
    onClick: (() -> Unit)?,
    modifier: Modifier = Modifier,
    selected: Boolean? = null,
    leading: (@Composable () -> Unit)? = null,
    trailing: (@Composable () -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    androidx.compose.foundation.layout.Row(
        modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
            .then(if (selected != null) Modifier.semantics { this.selected = selected } else Modifier)
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(12.dp),
    ) {
        leading?.invoke()
        Column(Modifier.weight(1f), verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(2.dp), content = content)
        if (selected == true) Icon(androidx.compose.material.icons.Icons.Filled.Check, contentDescription = null, tint = Fun.colors.ink)
        trailing?.invoke()
    }
}

/** A sheet with a title bar: a close button on the left and an optional action on the right (iOS sheet with `NavigationStack`). */
@Composable
fun SheetTitleBar(title: String, closeLabel: String, onClose: () -> Unit, action: (@Composable () -> Unit)? = null) {
    androidx.compose.foundation.layout.Row(
        Modifier.fillMaxWidth().padding(horizontal = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        TextButton(onClick = onClose) { Text(closeLabel, color = Fun.colors.ink) }
        Text(title, style = FunType.headline, color = Fun.colors.ink, textAlign = androidx.compose.ui.text.style.TextAlign.Center, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
        Box(Modifier.widthIn(min = 64.dp), contentAlignment = Alignment.CenterEnd) { action?.invoke() }
    }
}

/** The app's version name, for menus. */
@Composable
fun appVersion(): String {
    val context = androidx.compose.ui.platform.LocalContext.current
    return androidx.compose.runtime.remember {
        runCatching { context.packageManager.getPackageInfo(context.packageName, 0).versionName }.getOrNull() ?: ""
    }
}
