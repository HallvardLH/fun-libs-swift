package app.funlibs.views.auth

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.core.LocalStrings
import app.funlibs.core.common
import app.funlibs.core.kids
import app.funlibs.services.FunLibsHolder
import app.funlibs.theme.Fun
import app.funlibs.theme.FunType
import app.funlibs.views.components.FunSheet
import app.funlibs.views.components.ProminentButton
import app.funlibs.views.components.SecondaryButton
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.launch
import kotlin.random.Random

/** A grown-up check: what's 7 × 8? One question per ask, factors 6 to 9 like the iOS app. */
data class ParentalGateQuestion(val a: Int, val b: Int, val id: Long = System.nanoTime()) {
    companion object {
        fun random() = ParentalGateQuestion(Random.nextInt(6, 10), Random.nextInt(6, 10))
    }
}

/**
 * The "grown-up check" shown in Kids mode before anything that spends money or leaves the app.
 * Outside Kids mode the action just runs. Like the iOS `ParentalGate`.
 * `ParentalGateHost` (mounted once at the root) shows the questions.
 */
object ParentalGate {
    var question: ParentalGateQuestion? by mutableStateOf(null)
        private set
    private var pending: CompletableDeferred<Boolean>? = null

    val isKidMode: Boolean get() = FunLibsHolder.app.age.isKid

    /** True when the user may go on: always outside Kids mode, after the right answer in it. */
    suspend fun ask(): Boolean {
        if (!isKidMode) return true
        // A second request while one is open cancels the first.
        finish(false)
        val deferred = CompletableDeferred<Boolean>()
        pending = deferred
        question = ParentalGateQuestion.random()
        return deferred.await()
    }

    /** Closes the question and answers whoever asked. */
    fun finish(ok: Boolean) {
        val p = pending
        pending = null
        question = null
        p?.complete(ok)
    }
}

/** For screens: `gate.ask { … }` runs the block after the check (straight away outside Kids mode). */
class ParentalGateAsker(private val launch: (suspend () -> Unit) -> Unit) {
    fun ask(onPass: () -> Unit) = launch { if (ParentalGate.ask()) onPass() }
}

@Composable
fun rememberParentalGate(): ParentalGateAsker {
    val scope = rememberCoroutineScope()
    return remember(scope) { ParentalGateAsker { block -> scope.launch { block() } } }
}

/** Opens a link outside the app, behind the grown-up check in Kids mode. */
@Composable
fun rememberOpenExternal(): (String) -> Unit {
    val gate = rememberParentalGate()
    val context = LocalContext.current
    return { url -> gate.ask { runCatching { context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } } }
}

/** Presents the questions asked through `ParentalGate.ask()`. Mount once, at the app root. */
@Composable
fun ParentalGateHost(content: @Composable () -> Unit) {
    content()
    val question = ParentalGate.question
    if (question != null) {
        FunSheet(onDismiss = { ParentalGate.finish(false) }) {
            ParentalGateSheet(question) { ParentalGate.finish(it) }
        }
    }
}

/** The question itself. Like the iOS `ParentalGateSheet`. */
@Composable
fun ParentalGateSheet(question: ParentalGateQuestion, onFinish: (Boolean) -> Unit) {
    val str = LocalStrings.current
    var answer by remember(question.id) { mutableStateOf("") }
    var wrong by remember(question.id) { mutableStateOf(false) }
    val focus = remember { FocusRequester() }
    val submit = {
        if (answer.trim().toIntOrNull() == question.a * question.b) {
            onFinish(true)
        } else {
            wrong = true
            answer = ""
        }
    }
    Column(Modifier.fillMaxWidth().padding(24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text(str.kids.gateTitle, style = FunType.title2, color = Fun.colors.ink)
        Text(str.kids.gateIntro, style = FunType.callout, color = Fun.colors.ink2)
        Text(str.kids.gateQuestion(question.a, question.b), fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Fun.colors.ink)
        AuthField(
            label = str.kids.gateAnswer,
            value = answer,
            onValueChange = { value ->
                answer = value.filter { it.isDigit() && it.code < 128 }.take(3)
                if (value.isNotEmpty()) wrong = false
            },
            placeholder = str.kids.gateAnswer,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
            keyboardActions = KeyboardActions(onDone = { submit() }),
            focusRequester = focus,
        )
        if (wrong) Text(str.kids.gateWrong, style = FunType.subheadline, color = Fun.colors.danger)
        ProminentButton(str.kids.gateContinue, onClick = submit, enabled = answer.isNotEmpty())
        SecondaryButton(str.common.cancel, onClick = { onFinish(false) })
    }
    LaunchedEffect(question.id) { runCatching { focus.requestFocus() } }
}
