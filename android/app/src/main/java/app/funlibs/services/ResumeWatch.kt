package app.funlibs.services

import androidx.compose.runtime.snapshotFlow
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.ProcessLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.merge
import androidx.lifecycle.LifecycleEventObserver

/** Waits on things that happen outside the app: a browser tab handing a session back, or the user closing it. */
object ResumeWatch {
    /** Emits each time the app comes back to the foreground. */
    private fun resumes() = callbackFlow {
        val lifecycle = ProcessLifecycleOwner.get().lifecycle
        var wasStopped = false
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP) wasStopped = true
            if (event == Lifecycle.Event.ON_START && wasStopped) trySend(Unit)
        }
        lifecycle.addObserver(observer)
        awaitClose { lifecycle.removeObserver(observer) }
    }

    /**
     * True as soon as `done()` holds (it reads Compose state, so changes are seen); false when the app came
     * back to the foreground and `done()` still didn't hold a moment later (the user closed the tab).
     */
    suspend fun awaitResumeOrSession(done: () -> Boolean): Boolean {
        if (done()) return true
        val signedIn = snapshotFlow { done() }.filter { it }.map { true }
        val closed = resumes().map {
            // The callback link and the resume arrive together; give the session a moment to land.
            delay(1500)
            done()
        }
        return merge(signedIn, closed).first()
    }
}
