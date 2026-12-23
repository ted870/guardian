package cm.guardian.app.remote

import android.content.Context

/** Liaison avec l'espace parent, gardée sur le téléphone de l'enfant. */
class RemoteStore(context: Context) {

    private val prefs = context.getSharedPreferences("remote", Context.MODE_PRIVATE)

    /** Jeton secret de ce téléphone, ou null s'il n'est pas relié. */
    val token: String?
        get() = prefs.getString(KEY_TOKEN, null)

    val deviceName: String?
        get() = prefs.getString(KEY_NAME, null)

    val isPaired: Boolean
        get() = token != null

    fun pair(token: String, name: String) {
        prefs.edit().putString(KEY_TOKEN, token).putString(KEY_NAME, name).apply()
    }

    fun clear() {
        prefs.edit().clear().apply()
    }

    /** Accords déjà appliqués : un accord ne s'applique qu'une fois. */
    fun isApplied(id: String): Boolean = id in (prefs.getStringSet(KEY_APPLIED, emptySet()) ?: emptySet())

    fun markApplied(id: String) {
        val applied = (prefs.getStringSet(KEY_APPLIED, emptySet()) ?: emptySet()).toMutableList()
        applied += id
        val toReport = (prefs.getStringSet(KEY_TO_REPORT, emptySet()) ?: emptySet()) + id
        prefs.edit()
            .putStringSet(KEY_APPLIED, applied.takeLast(MAX_KEPT).toSet())
            .putStringSet(KEY_TO_REPORT, toReport)
            .apply()
    }

    /** Accords appliqués que le serveur ne connaît pas encore. */
    val toReport: Set<String>
        get() = prefs.getStringSet(KEY_TO_REPORT, emptySet()) ?: emptySet()

    fun reported(ids: Set<String>) {
        prefs.edit().putStringSet(KEY_TO_REPORT, toReport - ids).apply()
    }

    private companion object {
        const val KEY_TOKEN = "token"
        const val KEY_NAME = "name"
        const val KEY_APPLIED = "applied"
        const val KEY_TO_REPORT = "to_report"
        const val MAX_KEPT = 50
    }
}
