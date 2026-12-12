package app.funlibs.views.auth

import android.util.Log
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.funlibs.R
import app.funlibs.core.LocalStrings
import app.funlibs.core.socialSignIn
import app.funlibs.services.LocalSession
import app.funlibs.services.SessionStore
import app.funlibs.theme.Fun
import kotlinx.coroutines.launch

/**
 * "Continue with Apple". iOS uses Apple's native button and ID token; Android has no Apple SDK, so this opens
 * Apple's sign-in through Supabase in a Custom Tab (the Apple provider needs its web OAuth settings in
 * Supabase for this, see docs/sign-in-with-apple-and-google.md). White on the navy welcome page; follows
 * light/dark elsewhere, like Apple's own button.
 */
@Composable
fun AppleSignInButton(onDark: Boolean = false, onSignedIn: () -> Unit, onError: (Throwable) -> Unit) {
    val session = LocalSession.current
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    val white = onDark || Fun.colors.isDark
    Button(
        onClick = {
            busy = true
            scope.launch {
                try {
                    session.signInWithProvider(apple = true)
                    onSignedIn()
                } catch (e: SessionStore.SignInCancelled) {
                    Log.i("AppleSignIn", "Apple sign-in closed")
                } catch (e: Exception) {
                    onError(e)
                }
                busy = false
            }
        },
        enabled = !busy,
        modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = if (white) Color.White else Color.Black,
            contentColor = if (white) Color.Black else Color.White,
        ),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(painterResource(R.drawable.ic_apple), contentDescription = null, modifier = Modifier.size(18.dp))
            Text(LocalStrings.current.socialSignIn.continueWithApple, fontSize = 19.sp, fontWeight = FontWeight.Medium)
        }
    }
}

/**
 * "Continue with Google", under the Apple button on the welcome and sign-in screens. Opens Google's sign-in
 * through Supabase in a Custom Tab, like the iOS app's browser sheet. The Google provider must be enabled in
 * the Supabase dashboard and `funlibs://auth-callback` added to its redirect URLs.
 */
@Composable
fun GoogleSignInButton(onSignedIn: () -> Unit, onError: (Throwable) -> Unit) {
    val session = LocalSession.current
    val str = LocalStrings.current
    val scope = rememberCoroutineScope()
    var busy by remember { mutableStateOf(false) }
    Button(
        onClick = {
            busy = true
            scope.launch {
                try {
                    session.signInWithProvider(apple = false)
                    onSignedIn()
                } catch (e: SessionStore.SignInCancelled) {
                    Log.i("GoogleSignIn", "Google sign-in closed")
                } catch (e: Exception) {
                    onError(e)
                }
                busy = false
            }
        },
        enabled = !busy,
        modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp),
        border = BorderStroke(1.dp, Color(0xFF747775)),
        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = Color(0xFF1F1F1F)),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(painterResource(R.drawable.ic_google), contentDescription = null, tint = Color.Unspecified, modifier = Modifier.size(18.dp))
            Text(str.socialSignIn.continueWithGoogle, fontSize = 19.sp, fontWeight = FontWeight.Medium)
        }
    }
}
