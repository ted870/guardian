package cm.guardian.app.dns

import cm.guardian.app.net.u16
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayOutputStream

class DnsTest {

    @Test
    fun `une requête fabriquée se relit à l'identique, nom en minuscules`() {
        val query = Dns.buildQuery(0x1234, "WWW.YouTube.com", Dns.TYPE_AAAA)
        val question = assertNotNullQuestion(query)
        assertEquals(0x1234, question.id)
        assertEquals("www.youtube.com", question.name)
        assertEquals(Dns.TYPE_AAAA, question.type)
        assertEquals(query.size, question.questionEnd)
    }

    @Test
    fun `une réponse ou un message tronqué n'est pas pris pour une requête`() {
        val query = Dns.buildQuery(1, "example.com", Dns.TYPE_A)
        val asResponse = query.copyOf().also { it[2] = (it[2].toInt() or 0x80).toByte() }
        assertNull(Dns.parseQuery(asResponse))
        assertNull(Dns.parseQuery(query.copyOf(query.size - 3)))
        assertNull(Dns.parseQuery(ByteArray(5)))
    }

    @Test
    fun `réponse avec adresses, en-tête, question et réponses relisibles`() {
        val query = Dns.buildQuery(7, "www.youtube.com", Dns.TYPE_A)
        val question = assertNotNullQuestion(query)
        val addresses = listOf(byteArrayOf(216.toByte(), 239.toByte(), 38, 120), byteArrayOf(216.toByte(), 239.toByte(), 38, 119))
        val response = Dns.addressResponse(query, question, addresses, ttl = 300)

        assertEquals(7, response.u16(0))
        assertTrue("bit réponse", (response.u16(2) and 0x8000) != 0)
        assertTrue("récursion demandée conservée", (response.u16(2) and 0x0100) != 0)
        assertEquals(0, response.u16(2) and 0xF)
        assertEquals(2, response.u16(6))
        val parsed = Dns.answerAddresses(response, Dns.TYPE_A)
        assertEquals(2, parsed.size)
        assertArrayEquals(addresses[0], parsed[0])
        assertArrayEquals(addresses[1], parsed[1])
        assertTrue(Dns.answerAddresses(response, Dns.TYPE_AAAA).isEmpty())
    }

    @Test
    fun `réponse d'erreur NXDOMAIN sans aucune adresse`() {
        val query = Dns.buildQuery(9, "dns.google", Dns.TYPE_A)
        val response = Dns.errorResponse(query, assertNotNullQuestion(query), Dns.RCODE_NXDOMAIN)
        assertEquals(Dns.RCODE_NXDOMAIN, response.u16(2) and 0xF)
        assertEquals(0, response.u16(6))
        assertTrue(Dns.answerAddresses(response, Dns.TYPE_A).isEmpty())
    }

    @Test
    fun `les adresses sont trouvées derrière un CNAME et des noms compressés`() {
        // Réponse typique : www.youtube.com CNAME restrict.youtube.com, puis l'adresse A.
        val out = ByteArrayOutputStream()
        out.write(byteArrayOf(0, 1, 0x81.toByte(), 0x80.toByte(), 0, 1, 0, 2, 0, 0, 0, 0))
        out.write(Dns.buildQuery(1, "www.youtube.com", Dns.TYPE_A).copyOfRange(12, 33))
        // CNAME : nom = pointeur vers la question (offset 12), données = « restrict » + pointeur vers « youtube.com » (offset 16).
        val cnameData = byteArrayOf(8) + "restrict".toByteArray() + byteArrayOf(0xC0.toByte(), 16)
        out.write(byteArrayOf(0xC0.toByte(), 12, 0, 5, 0, 1, 0, 0, 1, 0x2C, 0, cnameData.size.toByte()))
        out.write(cnameData)
        // A : nom = pointeur vers les données du CNAME.
        out.write(byteArrayOf(0xC0.toByte(), 45, 0, 1, 0, 1, 0, 0, 1, 0x2C, 0, 4, 216.toByte(), 239.toByte(), 38, 120))

        val addresses = Dns.answerAddresses(out.toByteArray(), Dns.TYPE_A)
        assertEquals(1, addresses.size)
        assertArrayEquals(byteArrayOf(216.toByte(), 239.toByte(), 38, 120), addresses[0])
    }

    @Test
    fun `une réponse tronquée ne fait pas planter la lecture`() {
        val query = Dns.buildQuery(3, "example.com", Dns.TYPE_A)
        val response = Dns.addressResponse(query, assertNotNullQuestion(query), listOf(byteArrayOf(1, 2, 3, 4)), 60)
        for (cut in 0 until response.size) {
            Dns.answerAddresses(response.copyOf(cut), Dns.TYPE_A)
        }
    }

    private fun assertNotNullQuestion(query: ByteArray): DnsQuestion {
        val question = Dns.parseQuery(query)
        assertNotNull(question)
        return question!!
    }
}
