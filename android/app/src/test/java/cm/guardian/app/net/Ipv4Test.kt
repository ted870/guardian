package cm.guardian.app.net

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class Ipv4Test {

    private val phone = byteArrayOf(10, 111, 222.toByte(), 1)
    private val dns = byteArrayOf(10, 111, 222.toByte(), 2)

    @Test
    fun `un paquet construit se relit à l'identique`() {
        val payload = byteArrayOf(1, 2, 3, 4, 5)
        val packet = Ipv4.buildUdp(phone, 40000, dns, 53, payload)
        val parsed = Ipv4.parseUdp(packet, packet.size)
        assertNotNull(parsed)
        parsed!!
        assertArrayEquals(phone, parsed.sourceAddress)
        assertArrayEquals(dns, parsed.destinationAddress)
        assertEquals(40000, parsed.sourcePort)
        assertEquals(53, parsed.destinationPort)
        assertArrayEquals(payload, parsed.payload)
    }

    @Test
    fun `les sommes de contrôle IP et UDP sont valides`() {
        // Une somme valide, recalculée en l'incluant, donne 0.
        for (size in listOf(0, 1, 2, 33)) {
            val packet = Ipv4.buildUdp(dns, 53, phone, 40000, ByteArray(size) { it.toByte() })
            assertEquals(0, Ipv4.checksum(packet, 0, 20))
            assertEquals(0, Ipv4.udpChecksum(packet))
        }
    }

    @Test
    fun `les paquets qui ne sont pas de l'UDP IPv4 complet sont ignorés`() {
        val packet = Ipv4.buildUdp(phone, 40000, dns, 53, ByteArray(10))
        assertNull(Ipv4.parseUdp(packet, 10))
        assertNull(Ipv4.parseUdp(packet.copyOf().also { it[0] = 0x60 }, packet.size)) // IPv6
        assertNull(Ipv4.parseUdp(packet.copyOf().also { it[9] = 6 }, packet.size)) // TCP
        assertNull(Ipv4.parseUdp(packet.copyOf().also { it[6] = 0x20 }, packet.size)) // fragment
        assertNull(Ipv4.parseUdp(packet, packet.size - 1)) // tronqué
    }
}
