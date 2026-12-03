package cm.guardian.app.parent

import android.content.Context

/**
 * Journal local des coupures de la protection faites hors de GUARDIAN
 * (depuis les paramètres VPN du téléphone). Si le téléphone est relié, la coupure
 * est aussi signalée dans l'espace parent.
 */
class ProtectionEvents(context: Context) {

    private val prefs = context.getSharedPreferences("protection_events", Context.MODE_PRIVATE)

    /** Heure de la dernière coupure non vue par le parent, ou null. */
    val lastCutAt: Long?
        get() = prefs.getLong(KEY_LAST_CUT, 0).takeIf { it > 0 }

    /** Heure de la dernière coupure, même déjà vue : envoyée à l'espace parent. */
    val lastCutEver: Long?
        get() = prefs.getLong(KEY_LAST_CUT_EVER, 0).takeIf { it > 0 }

    fun recordCut(at: Long = System.currentTimeMillis()) {
        prefs.edit().putLong(KEY_LAST_CUT, at).putLong(KEY_LAST_CUT_EVER, at).apply()
    }

    fun acknowledge() {
        prefs.edit().remove(KEY_LAST_CUT).apply()
    }

    private companion object {
        const val KEY_LAST_CUT = "last_cut"
        const val KEY_LAST_CUT_EVER = "last_cut_ever"
    }
}
