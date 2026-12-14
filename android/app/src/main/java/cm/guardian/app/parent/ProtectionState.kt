package cm.guardian.app.parent

import android.content.Context

/**
 * Protection mise en pause par le parent (bouton « Désactiver la protection »).
 *
 * L'état est gardé sur le téléphone : si Android relance GUARDIAN tout seul
 * (« VPN toujours activé », redémarrage), la protection reste en pause tant que
 * le parent ne l'a pas réactivée. Sans cet état, le VPN permanent rallumait
 * le filtrage juste après l'arrêt (constaté sur un Infinix).
 */
object ProtectionState {
    private const val PREFS = "protection_state"
    private const val KEY_PAUSED = "paused_by_parent"

    @Volatile
    private var cached: Boolean? = null

    fun isPaused(context: Context): Boolean =
        cached ?: prefs(context).getBoolean(KEY_PAUSED, false).also { cached = it }

    fun setPaused(context: Context, paused: Boolean) {
        prefs(context).edit().putBoolean(KEY_PAUSED, paused).apply()
        cached = paused
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
