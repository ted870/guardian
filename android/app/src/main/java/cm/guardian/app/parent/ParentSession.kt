package cm.guardian.app.parent

import android.os.SystemClock

/**
 * Mode Parent : ouvert par le code parent, il se referme seul après
 * [DURATION_MS]. Il n'est gardé qu'en mémoire : un redémarrage le referme.
 */
object ParentSession {
    const val DURATION_MS = 5 * 60 * 1000L

    @Volatile
    private var openUntil = 0L

    val isOpen: Boolean get() = SystemClock.elapsedRealtime() < openUntil

    /** Minutes restantes, arrondies au supérieur. */
    val minutesLeft: Long
        get() = ((openUntil - SystemClock.elapsedRealtime()).coerceAtLeast(0) + 59_999) / 60_000

    fun open() {
        openUntil = SystemClock.elapsedRealtime() + DURATION_MS
    }

    fun close() {
        openUntil = 0L
    }
}
