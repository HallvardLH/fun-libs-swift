package app.funlibs.views.auth

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import app.funlibs.app.AppRouter
import app.funlibs.app.BackStack
import app.funlibs.app.Entry
import app.funlibs.app.LocalAuthPath
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.auth
import app.funlibs.core.common
import app.funlibs.services.LocalSession
import app.funlibs.theme.Fun
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.FormColumn
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.ProminentButton
import kotlinx.coroutines.launch

/** Email and password. Like the iOS `SignInScreen`. Pushed from the welcome screen, or from inside the tabs for a guest. */
@Composable
fun SignInScreen() {
    val session = LocalSession.current
    val router = LocalRouter.current
    val authPath = LocalAuthPath.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    val passwordFocus = remember { FocusRequester() }

    fun submit() {
        if (busy) return
        if (email.isBlank() || password.isEmpty()) {
            alert = AlertMessage(str.common.error, str.auth.enterEmailPassword)
            return
        }
        busy = true
        scope.launch {
            try {
                session.signIn(email, password)
                finishAuth(router, authPath)
            } catch (e: Exception) {
                alert = AlertMessage.error(e, str.common.error)
            }
            busy = false
        }
    }

    FunScreen(str.auth.welcomeBack, large = true) { padding ->
        FormColumn(padding, spacing = 18.dp) {
            Text(str.auth.signInSub, color = Fun.colors.ink2, modifier = Modifier.padding(bottom = 6.dp))
            AuthField(
                label = str.auth.email,
                value = email,
                onValueChange = { email = it },
                placeholder = str.auth.emailPlaceholder,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, capitalization = KeyboardCapitalization.None, autoCorrectEnabled = false, imeAction = ImeAction.Next),
                keyboardActions = KeyboardActions(onNext = { runCatching { passwordFocus.requestFocus() } }),
                modifier = Modifier.semantics { contentType = ContentType.EmailAddress },
            )
            AuthField(
                label = str.auth.password,
                value = password,
                onValueChange = { password = it },
                placeholder = str.auth.passwordPlaceholder,
                isPassword = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, autoCorrectEnabled = false, imeAction = ImeAction.Go),
                keyboardActions = KeyboardActions(onGo = { submit() }),
                focusRequester = passwordFocus,
                modifier = Modifier.semantics { contentType = ContentType.Password },
            )
            ProminentButton(str.common.signIn, onClick = ::submit, busy = busy)
            AppleSignInButton(onSignedIn = { finishAuth(router, authPath) }, onError = { alert = AlertMessage.error(it, str.common.error) })
            GoogleSignInButton(onSignedIn = { finishAuth(router, authPath) }, onError = { alert = AlertMessage.error(it, str.common.error) })
            Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp, androidx.compose.ui.Alignment.CenterHorizontally)) {
                Text(str.auth.newHere, color = Fun.colors.ink2)
                Text(
                    str.auth.createAccount,
                    fontWeight = FontWeight.Bold,
                    textDecoration = TextDecoration.Underline,
                    color = Fun.colors.ink,
                    modifier = Modifier.clickable { replaceTop(router, authPath, Route.CreateAccount) },
                )
            }
        }
    }
    FunAlert(alert) { alert = null }
}

/** Sign in ⇄ sign up swap places, like `router.replace`. */
fun replaceTop(router: AppRouter, authPath: BackStack?, route: Route) {
    if (authPath != null) {
        if (authPath.isNotEmpty()) authPath.removeAt(authPath.lastIndex)
        authPath.add(Entry(route))
    } else {
        router.replaceTop(route)
    }
}

/** Pushes on whichever stack this screen is on: the welcome screen's own, or the tab's. */
fun pushAuth(router: AppRouter, authPath: BackStack?, route: Route) {
    if (authPath != null) authPath.add(Entry(route)) else router.push(route)
}
