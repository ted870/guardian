package cm.guardian.app.dns

import android.content.Context

/**
 * Sites débloqués par le parent, à distance. Un site autorisé est résolu par un DNS
 * sans filtrage familial, pour la durée choisie par le parent. Les règles de
 * [FilterPolicy] (contournements bloqués, modes protégés forcés) restent prioritaires.
 */
object SiteAllowList {
    private const val PREFS = "site_allow_list"
    const val FOREVER = Long.MAX_VALUE

    @Volatile
    private var cache: Map<String, Long>? = null

    /** Autorise [site] pendant [minutes] ; 0 = toujours. */
    fun allow(context: Context, site: String, minutes: Int, now: Long = System.currentTimeMillis()) {
        val domain = normalize(site) ?: return
        val until = if (minutes <= 0) FOREVER else now + minutes * 60_000L
        prefs(context).edit().putLong(domain, until).apply()
        cache = null
    }

    fun isAllowed(context: Context, host: String, now: Long = System.currentTimeMillis()): Boolean {
        val entries = cache ?: load(context).also { cache = it }
        return entries.any { (domain, until) -> until > now && matches(host, domain) }
    }

    /** Sites encore autorisés, pour l'affichage. */
    fun active(context: Context, now: Long = System.currentTimeMillis()): Map<String, Long> =
        load(context).filterValues { it > now }

    private fun load(context: Context): Map<String, Long> =
        prefs(context).all.mapNotNull { (key, value) -> (value as? Long)?.let { key to it } }.toMap()

    private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    /** « https://www.Exemple.cm/page » devient « exemple.cm » ; null si ce n'est pas un nom de site. */
    fun normalize(input: String): String? {
        var site = input.trim().lowercase()
        site = site.replace(Regex("^[a-z][a-z0-9+.-]*://"), "")
        site = site.split('/', '?', '#', ':').first().trimEnd('.').removePrefix("www.")
        val valid = Regex("^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z][a-z0-9-]{1,62}$")
        return if (valid.matches(site)) site else null
    }

    /** Le nom demandé est le site lui-même ou l'un de ses sous-domaines. */
    fun matches(host: String, domain: String): Boolean {
        val name = host.lowercase().trimEnd('.')
        return name == domain || name.endsWith(".$domain")
    }
}
