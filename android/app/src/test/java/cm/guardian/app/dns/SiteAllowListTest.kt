package cm.guardian.app.dns

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SiteAllowListTest {

    @Test
    fun `une adresse complète devient un nom de site`() {
        assertEquals("exemple.cm", SiteAllowList.normalize("https://www.Exemple.cm/page?x=1"))
        assertEquals("fr.wikipedia.org", SiteAllowList.normalize("  fr.wikipedia.org/wiki/Cameroun "))
        assertEquals("site.cm", SiteAllowList.normalize("site.cm:8080"))
    }

    @Test
    fun `ce qui n'est pas un site est refusé`() {
        assertNull(SiteAllowList.normalize("pas un site"))
        assertNull(SiteAllowList.normalize("localhost"))
        assertNull(SiteAllowList.normalize(""))
        assertNull(SiteAllowList.normalize("192.168.1.1"))
    }

    @Test
    fun `un site autorisé couvre ses sous-domaines, pas ses voisins`() {
        assertTrue(SiteAllowList.matches("exemple.cm", "exemple.cm"))
        assertTrue(SiteAllowList.matches("WWW.Exemple.cm.", "exemple.cm"))
        assertTrue(SiteAllowList.matches("cdn.exemple.cm", "exemple.cm"))
        assertFalse(SiteAllowList.matches("autreexemple.cm", "exemple.cm"))
        assertFalse(SiteAllowList.matches("exemple.cm.pirate.com", "exemple.cm"))
    }
}
