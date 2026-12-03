package cm.guardian.app

import org.junit.Assert.assertEquals
import org.junit.Test

class ProtectionCheckTest {

    private val safe = setOf("216.239.38.120", "2001:4860:4802:32::78")

    @Test
    fun `protégé quand toutes les adresses sont celles de la version protégée`() {
        assertEquals(CheckResult.PROTECTED, ProtectionCheck.compare(setOf("216.239.38.120"), safe))
        assertEquals(CheckResult.PROTECTED, ProtectionCheck.compare(safe, safe))
    }

    @Test
    fun `non protégé dès qu'une adresse ordinaire apparaît`() {
        assertEquals(CheckResult.NOT_PROTECTED, ProtectionCheck.compare(setOf("216.239.38.120", "142.250.184.100"), safe))
    }

    @Test
    fun `inconnu sans réponse`() {
        assertEquals(CheckResult.UNKNOWN, ProtectionCheck.compare(emptySet(), safe))
        assertEquals(CheckResult.UNKNOWN, ProtectionCheck.compare(setOf("1.2.3.4"), emptySet()))
    }
}
