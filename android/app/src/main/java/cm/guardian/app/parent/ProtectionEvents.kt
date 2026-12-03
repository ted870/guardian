package cm.guardian.app.parent

import android.content.Context

/**
 * Journal local des coupures de la protection faites hors de GUARDIAN
 * (depuis les paramètres VPN du téléphone). Plus tard, ces événements seront
 * aussi envoyés au téléphone du parent.
 */
class ProtectionEvents(context: Context) {

    private val prefs = context.getSharedPreferences("protection_events", Context.MODE_PRIVATE)

    /** Heure de la dernière coupure non vue par le parent, ou null. */
    val lastCutAt: Long?
        get() = prefs.getLong(KEY_LAST_CUT, 0).takeIf { it > 0 }

    fun recordCut(at: Long = System.currentTimeMillis()) {
        prefs.edit().putLong(KEY_LAST_CUT, at).apply()
    }

    fun acknowledge() {
        prefs.edit().remove(KEY_LAST_CUT).apply()
    }

    private companion object {
        const val KEY_LAST_CUT = "last_cut"
    }
}
