package cm.guardian.app

import cm.guardian.app.dns.FilterPolicy
import java.net.InetAddress
import java.net.UnknownHostException

/** Résultat de la vérification d'un service (YouTube, Google…). */
enum class CheckResult { PROTECTED, NOT_PROTECTED, UNKNOWN }

/**
 * Vérifie sur le téléphone même que le filtrage agit : le nom du service doit
 * donner exactement les adresses de sa version protégée.
 */
object ProtectionCheck {

    fun youtube(): CheckResult = check("www.youtube.com", FilterPolicy.YOUTUBE_RESTRICT)

    fun google(): CheckResult = check("www.google.com", FilterPolicy.GOOGLE_SAFESEARCH)

    private fun check(host: String, safeHost: String): CheckResult {
        val safe = resolve(safeHost) ?: return CheckResult.UNKNOWN
        val actual = resolve(host) ?: return CheckResult.UNKNOWN
        return compare(actual, safe)
    }

    /** Protégé si toutes les adresses obtenues appartiennent à la version protégée. */
    fun compare(actual: Set<String>, safe: Set<String>): CheckResult = when {
        actual.isEmpty() || safe.isEmpty() -> CheckResult.UNKNOWN
        safe.containsAll(actual) -> CheckResult.PROTECTED
        else -> CheckResult.NOT_PROTECTED
    }

    private fun resolve(host: String): Set<String>? = try {
        InetAddress.getAllByName(host).mapNotNull { it.hostAddress }.toSet()
    } catch (e: UnknownHostException) {
        null
    }
}
