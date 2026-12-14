package cm.guardian.app.text

import cm.guardian.app.a11y.ProtectedScreens
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class TextFilterTest {

    @Test
    fun `la normalisation retire accents, majuscules, ponctuation et substitutions`() {
        assertEquals("video porno", TextFilter.normalize("Vidéo P0RN0 !!!"))
        assertEquals("porn", TextFilter.normalize("pooorn"))
        assertEquals("pornographie", TextFilter.normalize("PORNOGRAPHIE."))
        assertEquals("cooperation", TextFilter.normalize("coopération"))
    }

    @Test
    fun `un terme pornographique suffit à masquer l'écran`() {
        assertTrue(TextFilter.isHarmful("Regarde cette vidéo porno"))
        assertTrue(TextFilter.isHarmful("p0rn0 gratuit"))
        assertTrue(TextFilter.isHarmful("best XXX videos"))
        assertTrue(TextFilter.isHarmful("free porn here"))
    }

    @Test
    fun `plusieurs termes explicites ensemble masquent l'écran`() {
        assertTrue(TextFilter.isHarmful("salope, je vais te niquer"))
        assertTrue(TextFilter.isHarmful("horny milf"))
    }

    @Test
    fun `un cours de biologie ou un texte ordinaire passe`() {
        assertFalse(TextFilter.isHarmful("Le sexe de l'enfant est déterminé par les chromosomes. Le pénis et le vagin sont des organes."))
        assertFalse(TextFilter.isHarmful("Le baiser de Judas, chapitre 26 de l'évangile selon Matthieu"))
        assertFalse(TextFilter.isHarmful("Mon chat et ma chatte dorment, il faut sucer le bonbon"))
        assertFalse(TextFilter.isHarmful("Match Lions Indomptables : le Cameroun gagne 2-1 à Yaoundé"))
        assertFalse(TextFilter.isHarmful("Taxi 2014, lot 33, bureau 145"))
        assertFalse(TextFilter.isHarmful(""))
    }

    @Test
    fun `un terme répété ne compte qu'une fois`() {
        assertEquals(1, TextFilter.score("sexe sexe sexe sexe"))
    }

    @Test
    fun `un mot du parent masque l'écran à lui seul`() {
        val custom = setOf("tiktok", "free fire").map { TextFilter.normalize(it) }
        assertTrue(TextFilter.isHarmful("Regarde cette vidéo TikTok !", custom))
        assertTrue(TextFilter.isHarmful("On joue à FREE-FIRE ce soir ?", custom))
        assertFalse(TextFilter.isHarmful("Regarde cette vidéo TikTok !"))
    }

    @Test
    fun `un mot du parent ne masque que le mot entier`() {
        val custom = listOf(TextFilter.normalize("sexe"))
        assertFalse(TextFilter.isHarmful("Middlesex, Angleterre", custom))
        assertFalse(TextFilter.isHarmful("Ma sœur joue au foot", listOf(TextFilter.normalize("fire"))))
    }

    @Test
    fun `les mots du parent sont nettoyés`() {
        assertEquals("free fire", CustomWords.clean("  Free   Fire "))
        assertEquals(null, CustomWords.clean(" "))
        assertEquals(null, CustomWords.clean("!"))
        assertEquals(null, CustomWords.clean("a".repeat(CustomWords.MAX_LENGTH + 1)))
    }

    @Test
    fun `les réglages qui parlent de GUARDIAN sont protégés, pas les autres`() {
        assertTrue(ProtectedScreens.isProtected("com.android.settings", "Infos sur l'appli\nGUARDIAN\nDésinstaller\nForcer l'arrêt"))
        assertTrue(ProtectedScreens.isProtected("com.google.android.packageinstaller", "Voulez-vous désinstaller cette appli ? Guardian"))
        assertTrue(ProtectedScreens.isProtected("com.android.vpndialogs", "GUARDIAN\nVPN activé\nDéconnecter"))
        assertFalse(ProtectedScreens.isProtected("com.android.settings", "Wi-Fi\nBluetooth\nSon"))
        assertFalse(ProtectedScreens.isProtected("com.whatsapp", "GUARDIAN est super"))
    }
}
