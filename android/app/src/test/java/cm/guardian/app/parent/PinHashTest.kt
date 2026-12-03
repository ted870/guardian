package cm.guardian.app.parent

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PinHashTest {

    private val salt = ByteArray(16) { it.toByte() }

    @Test
    fun `un code parent fait 4 à 8 chiffres`() {
        assertTrue(PinHash.isValid("1234"))
        assertTrue(PinHash.isValid("12345678"))
        assertFalse(PinHash.isValid("123"))
        assertFalse(PinHash.isValid("123456789"))
        assertFalse(PinHash.isValid("12a4"))
        assertFalse(PinHash.isValid("12 34"))
        assertFalse(PinHash.isValid(""))
    }

    @Test
    fun `même code et même sel donnent la même empreinte de 32 octets`() {
        val a = PinHash.hash("2580", salt, iterations = 1000)
        assertEquals(32, a.size)
        assertArrayEquals(a, PinHash.hash("2580", salt, iterations = 1000))
    }

    @Test
    fun `le bon code est reconnu, un autre code ou un autre sel non`() {
        val expected = PinHash.hash("2580", salt, iterations = 1000)
        assertTrue(PinHash.matches("2580", salt, expected, iterations = 1000))
        assertFalse(PinHash.matches("2581", salt, expected, iterations = 1000))
        assertFalse(PinHash.matches("2580", ByteArray(16), expected, iterations = 1000))
    }
}
