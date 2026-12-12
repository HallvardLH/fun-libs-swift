package app.funlibs.views.auth

import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import app.funlibs.app.LocalAuthPath
import app.funlibs.app.LocalRouter
import app.funlibs.app.Route
import app.funlibs.core.LocalStrings
import app.funlibs.core.auth
import app.funlibs.core.common
import app.funlibs.core.socialSignIn
import app.funlibs.theme.Fun
import app.funlibs.views.components.AlertMessage
import app.funlibs.views.components.FormColumn
import app.funlibs.views.components.FunAlert
import app.funlibs.views.components.FunScreen
import app.funlibs.views.components.SecondaryButton

/**
 * How to create an account: Apple, Google or email. Every "Create a free account" / "Create an account"
 * button opens this; email goes on to `SignUpScreen`. Like the iOS `CreateAccountScreen`.
 */
@Composable
fun CreateAccountScreen() {
    val router = LocalRouter.current
    val authPath = LocalAuthPath.current
    val str = LocalStrings.current
    var alert by remember { mutableStateOf<AlertMessage?>(null) }
    val done = { finishAuth(router, authPath) }
    val show = { e: Throwable -> alert = AlertMessage.error(e, str.common.error) }
    FunScreen(str.auth.createYourAccount, large = true) { padding ->
        FormColumn(padding) {
            Text(str.auth.signUpSub, color = Fun.colors.ink2, modifier = Modifier.padding(bottom = 10.dp))
            AppleSignInButton(onSignedIn = done, onError = show)
            GoogleSignInButton(onSignedIn = done, onError = show)
            SecondaryButton(
                str.socialSignIn.continueWithEmail,
                onClick = { pushAuth(router, authPath, Route.SignUp) },
                icon = { Icon(Icons.Filled.Email, contentDescription = null, modifier = Modifier.size(20.dp)) },
            )
            SignUpSkipLink()
            LegalNotice()
        }
    }
    FunAlert(alert) { alert = null }
}
