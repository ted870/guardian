package cm.guardian.app.dns

import org.junit.Assert.assertEquals
import org.junit.Test

class FilterPolicyTest {

    @Test
    fun `YouTube passe en mode restreint, appli comme navigateur`() {
        for (host in listOf("www.youtube.com", "m.youtube.com", "youtubei.googleapis.com", "WWW.YouTube.com.")) {
            assertEquals(host, Decision.Rewrite(FilterPolicy.YOUTUBE_RESTRICT), FilterPolicy.decide(host))
        }
    }

    @Test
    fun `la recherche Google est forcée en SafeSearch, y compris google cm`() {
        for (host in listOf("www.google.com", "google.com", "www.google.cm", "www.google.fr", "www.google.co.uk", "google.com.ng")) {
            assertEquals(host, Decision.Rewrite(FilterPolicy.GOOGLE_SAFESEARCH), FilterPolicy.decide(host))
        }
    }

    @Test
    fun `les autres services Google ne sont pas touchés`() {
        for (host in listOf("mail.google.com", "play.google.com", "googleapis.com", "notgoogle.com", "google.example.org")) {
            assertEquals(host, Decision.Allow, FilterPolicy.decide(host))
        }
    }

    @Test
    fun `Bing et DuckDuckGo passent en recherche protégée`() {
        assertEquals(Decision.Rewrite(FilterPolicy.BING_STRICT), FilterPolicy.decide("www.bing.com"))
        assertEquals(Decision.Rewrite(FilterPolicy.DUCKDUCKGO_SAFE), FilterPolicy.decide("duckduckgo.com"))
    }

    @Test
    fun `les DNS chiffrés publics et le témoin de Firefox sont bloqués`() {
        for (host in listOf("use-application-dns.net", "dns.google", "cloudflare-dns.com", "mozilla.cloudflare-dns.com", "dns.quad9.net")) {
            assertEquals(host, Decision.Block, FilterPolicy.decide(host))
        }
    }

    @Test
    fun `un site ordinaire est transmis au serveur familial`() {
        assertEquals(Decision.Allow, FilterPolicy.decide("www.cameroon-tribune.cm"))
        assertEquals(Decision.Allow, FilterPolicy.decide("notdns.google.org"))
    }
}
