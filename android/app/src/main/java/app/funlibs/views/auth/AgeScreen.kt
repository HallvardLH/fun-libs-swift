package app.funlibs.views.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.core.LocalStrings
import app.funlibs.core.age
import app.funlibs.core.common
import app.funlibs.services.AgeStore
import app.funlibs.services.LocalAge
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.ConfirmDialog
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.ProminentButton
import kotlinx.coroutines.launch

/**
 * First launch: a neutral age question. No default answer, and nothing on screen says what the answer changes.
 * Only the resulting band is kept (`AgeStore`). Under 13 gets Kids mode, which has no account at all.
 * Like the iOS `AgeScreen`.
 */
@Composable
fun AgeScreen() {
    val age = LocalAge.current
    val session = LocalSession.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    val focusManager = LocalFocusManager.current
    var month by rememberSaveable { mutableStateOf("") }
    var year by rememberSaveable { mutableStateOf("") }
    var invalid by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    var confirmingDelete by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    val yearFocus = remember { FocusRequester() }

    fun submit() {
        val band = AgeStore.band(month.toIntOrNull() ?: 0, year.toIntOrNull() ?: 0)
        if (band == null) {
            invalid = true
            return
        }
        invalid = false
        focusManager.clearFocus()
        // An account that already exists on this device can't carry over into Kids mode, so it's deleted first.
        if (band == AgeStore.Band.kid && session.session != null) {
            confirmingDelete = true
            return
        }
        age.updateBand(band)
    }

    fun deleteAndContinue() {
        busy = true
        scope.launch {
            try {
                session.deleteAccount(str)
                age.updateBand(AgeStore.Band.kid)
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.age.deleteFailed)
            }
            busy = false
        }
    }

    BoxWithConstraints(Modifier.fillMaxSize().background(Fun.colors.ground).safeDrawingPadding().imePadding()) {
        val minHeight = maxHeight
        Box(Modifier.fillMaxSize().verticalScroll(rememberScrollState()), contentAlignment = Alignment.Center) {
            Column(
                Modifier.widthIn(max = 520.dp).fillMaxWidth().heightIn(min = minHeight).padding(horizontal = 28.dp, vertical = 24.dp),
                verticalArrangement = Arrangement.spacedBy(20.dp, Alignment.CenterVertically),
            ) {
                LogoTile(56.dp)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(str.age.title, fontSize = 36.sp, fontWeight = FontWeight.Black, color = Fun.colors.ink, modifier = Modifier.semantics { heading() })
                    Text(str.age.question, style = FunType.title3, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
                    Text(str.age.sub, style = FunType.subheadline, color = Fun.colors.ink2)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    NumberField(str.age.month, month, maxLength = 2, modifier = Modifier.weight(1f)) {
                        month = it
                        invalid = false
                        // Month done: on to the year.
                        if (it.length == 2) runCatching { yearFocus.requestFocus() }
                    }
                    NumberField(str.age.year, year, maxLength = 4, modifier = Modifier.weight(1f).focusRequester(yearFocus)) {
                        year = it
                        invalid = false
                    }
                }
                if (invalid) Text(str.age.invalid, style = FunType.subheadline, color = Fun.colors.danger)
                ProminentButton(str.age.`continue`, onClick = ::submit, enabled = month.isNotEmpty() && year.length >= 4, busy = busy)
                LegalNotice()
            }
        }
    }
    if (confirmingDelete) {
        ConfirmDialog(
            title = str.age.deleteTitle,
            message = str.age.deleteMessage,
            confirm = str.age.deleteConfirm,
            cancel = str.common.cancel,
            destructive = true,
            onConfirm = ::deleteAndContinue,
            onDismiss = { confirmingDelete = false },
        )
    }
    FunAlert(alert) { alert = null }
}

@Composable
private fun NumberField(label: String, value: String, maxLength: Int, modifier: Modifier = Modifier, onChange: (String) -> Unit) {
    Box(
        modifier.height(56.dp).background(Fun.colors.surface, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp),
        contentAlignment = Alignment.CenterStart,
    ) {
        if (value.isEmpty()) Text(label, style = FunType.title2.copy(fontWeight = FontWeight.Normal), color = Fun.colors.ink3)
        BasicTextField(
            value = value,
            onValueChange = { onChange(it.filter { c -> c.isDigit() && c.code < 128 }.take(maxLength)) },
            singleLine = true,
            textStyle = FunType.title2.copy(fontWeight = FontWeight.Normal, color = Fun.colors.ink),
            cursorBrush = SolidColor(Fun.colors.ink),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            modifier = Modifier.fillMaxWidth().semantics { contentDescription = label },
        )
    }
}

/**
 * Keeps Kids mode free of accounts: a session left over from before the age was known is dropped on this
 * device. Like the iOS `ageGuard()`. Mount once, at the app root.
 */
@Composable
fun AgeGuard() {
    val age = LocalAge.current
    val session = LocalSession.current
    val needed = session.ready && age.isKid && session.session != null
    LaunchedEffect(needed) {
        if (needed) session.signOutLocally()
    }
}
