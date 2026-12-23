package cm.guardian.app.remote

import android.content.Context
import cm.guardian.app.a11y.GuardianAccessibilityService
import cm.guardian.app.dns.SiteAllowList
import cm.guardian.app.parent.ParentSession
import cm.guardian.app.parent.ProtectionEvents
import cm.guardian.app.text.CustomWords
import cm.guardian.app.vpn.GuardianVpnService
import org.json.JSONArray
import org.json.JSONObject

/** Une demande de l'enfant, telle que le serveur la connaît. */
data class RemoteRequest(
    val id: String,
    val kind: String,
    val site: String?,
    val status: String,
    val minutes: Int,
    val usable: Boolean,
) {
    val isParentMode: Boolean get() = kind == KIND_PARENT_MODE

    companion object {
        const val KIND_PARENT_MODE = "parent_mode"
        const val KIND_SITE = "site"
        const val PENDING = "pending"
        const val APPROVED = "approved"
        const val REFUSED = "refused"
        const val EXPIRED = "expired"
    }
}

/** Résultat d'une synchronisation : les demandes récentes, et les accords appliqués à l'instant. */
data class SyncResult(val requests: List<RemoteRequest>, val applied: List<RemoteRequest>)

/**
 * Échange avec le serveur : envoie l'état de la protection, reçoit les réponses du
 * parent et applique les accords (ouvrir le mode Parent, débloquer un site).
 * Appelé par l'écran principal (toutes les 3 s pendant une attente) et par le VPN
 * (toutes les 5 min). À appeler hors du fil principal.
 */
object RemoteSync {

    @Synchronized
    fun sync(context: Context): SyncResult {
        val store = RemoteStore(context)
        val token = store.token ?: return SyncResult(emptyList(), emptyList())
        val toReport = store.toReport
        val body = JSONObject()
            .put("version", appVersion(context))
            .put("vpn", GuardianVpnService.isProtecting(context))
            .put("screen", GuardianAccessibilityService.isRunning)
            .put("cutAt", ProtectionEvents(context).lastCutEver ?: JSONObject.NULL)
            .put("applied", JSONArray(toReport.toList()))
        val response = try {
            RemoteApi.post("/api/device/sync", token, body)
        } catch (e: RemoteException) {
            // Le parent a délié ce téléphone : on oublie la liaison.
            if (e.status == 401) {
                store.clear()
                CustomWords.setRemote(context, emptyList())
            }
            throw e
        }
        store.reported(toReport)

        // Mots à bloquer ajoutés dans l'espace parent (absents si le serveur est plus ancien).
        response.optJSONArray("words")?.let { words ->
            CustomWords.setRemote(context, (0 until words.length()).map { words.optString(it) })
        }

        val requests = parse(response.optJSONArray("requests"))
        val applied = requests.filter { it.status == RemoteRequest.APPROVED && it.usable && !store.isApplied(it.id) }
        for (request in applied) {
            apply(context, request)
            store.markApplied(request.id)
        }
        return SyncResult(requests, applied)
    }

    /** Envoie une demande au parent. Renvoie son identifiant. */
    fun ask(context: Context, kind: String, site: String?, message: String?): String {
        val token = RemoteStore(context).token ?: throw RemoteException(401, "Ce téléphone n'est pas relié au parent.")
        val body = JSONObject().put("kind", kind)
        if (site != null) body.put("site", site)
        if (!message.isNullOrBlank()) body.put("message", message)
        return RemoteApi.post("/api/device/requests", token, body).getString("id")
    }

    /** Relie ce téléphone avec le code à 6 chiffres affiché dans l'espace parent. */
    fun pair(context: Context, code: String, name: String) {
        val response = RemoteApi.post("/api/devices/pair", null, JSONObject().put("code", code).put("name", name))
        RemoteStore(context).pair(response.getString("token"), response.optString("name", name))
    }

    fun unpair(context: Context) {
        val store = RemoteStore(context)
        try {
            RemoteApi.delete("/api/device", store.token)
        } catch (e: RemoteException) {
            if (e.status != 401) throw e
        }
        store.clear()
        // Les mots de cet espace parent ne s'appliquent plus.
        CustomWords.setRemote(context, emptyList())
    }

    private fun apply(context: Context, request: RemoteRequest) {
        when (request.kind) {
            RemoteRequest.KIND_PARENT_MODE -> ParentSession.open(request.minutes.coerceIn(1, 30) * 60_000L)
            RemoteRequest.KIND_SITE -> request.site?.let { SiteAllowList.allow(context, it, request.minutes) }
        }
    }

    private fun parse(array: JSONArray?): List<RemoteRequest> {
        if (array == null) return emptyList()
        return (0 until array.length()).map { i ->
            val item = array.getJSONObject(i)
            RemoteRequest(
                id = item.getString("id"),
                kind = item.getString("kind"),
                site = if (item.isNull("site")) null else item.optString("site"),
                status = item.getString("status"),
                minutes = if (item.isNull("minutes")) 0 else item.optInt("minutes"),
                usable = item.optBoolean("usable"),
            )
        }
    }

    @Suppress("DEPRECATION")
    private fun appVersion(context: Context): String =
        try {
            context.packageManager.getPackageInfo(context.packageName, 0).versionName ?: "?"
        } catch (e: Exception) {
            "?"
        }
}
