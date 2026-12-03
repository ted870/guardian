package cm.guardian.app.dns

/** Ce que GUARDIAN fait d'une requête DNS. */
sealed interface Decision {
    /** Transmettre au serveur de filtrage familial, tel quel. */
    data object Allow : Decision

    /** Répondre « ce site n'existe pas ». */
    data object Block : Decision

    /** Répondre avec les adresses de [target] : c'est ainsi qu'on force les modes protégés. */
    data class Rewrite(val target: String) : Decision
}

/**
 * Règles de la couche 1. Les sites pour adultes et les logiciels malveillants sont
 * bloqués par le serveur amont (Cloudflare for Families) ; ces règles ajoutent les
 * modes protégés et ferment les contournements les plus courants.
 */
object FilterPolicy {
    /** Mode restreint strict de YouTube, documenté par Google. */
    const val YOUTUBE_RESTRICT = "restrict.youtube.com"
    const val GOOGLE_SAFESEARCH = "forcesafesearch.google.com"
    const val BING_STRICT = "strict.bing.com"
    const val DUCKDUCKGO_SAFE = "safe.duckduckgo.com"

    private val youtubeHosts = setOf(
        "www.youtube.com",
        "m.youtube.com",
        "youtubei.googleapis.com",
        "youtube.googleapis.com",
        "www.youtube-nocookie.com",
    )

    private val bingHosts = setOf("www.bing.com", "bing.com")

    private val duckDuckGoHosts = setOf("duckduckgo.com", "www.duckduckgo.com")

    /** Moteur Google : google.com, google.cm, google.co.uk, google.com.ng… avec ou sans « www ». */
    private val googleSearch = Regex("^(www\\.)?google\\.(com|[a-z]{2}|com?\\.[a-z]{2})$")

    /**
     * Contournements : serveurs DNS chiffrés publics, qui permettraient à un navigateur
     * d'échapper au filtrage, et le domaine témoin de Firefox, dont le blocage
     * désactive son DNS chiffré automatique. Les sous-domaines sont bloqués aussi.
     */
    private val blockedDomains = listOf(
        "use-application-dns.net",
        "dns.google",
        "dns.google.com",
        "cloudflare-dns.com",
        "one.one.one.one",
        "dns.quad9.net",
        "doh.opendns.com",
        "dns.adguard.com",
        "dns.adguard-dns.com",
        "dns.nextdns.io",
        "doh.cleanbrowsing.org",
    )

    fun decide(name: String): Decision {
        val host = name.lowercase().trimEnd('.')
        return when {
            blockedDomains.any { host == it || host.endsWith(".$it") } -> Decision.Block
            host in youtubeHosts -> Decision.Rewrite(YOUTUBE_RESTRICT)
            googleSearch.matches(host) -> Decision.Rewrite(GOOGLE_SAFESEARCH)
            host in bingHosts -> Decision.Rewrite(BING_STRICT)
            host in duckDuckGoHosts -> Decision.Rewrite(DUCKDUCKGO_SAFE)
            else -> Decision.Allow
        }
    }
}
