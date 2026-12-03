package cm.guardian.app.net

/** Datagramme UDP sur IPv4, tel qu'il sort du tunnel VPN. */
class UdpPacket(
    val sourceAddress: ByteArray,
    val destinationAddress: ByteArray,
    val sourcePort: Int,
    val destinationPort: Int,
    val payload: ByteArray,
)

/**
 * Lecture et écriture des paquets IPv4/UDP du tunnel. Le VPN ne fait passer que
 * le DNS : tout autre paquet est ignoré.
 */
object Ipv4 {
    private const val HEADER_LENGTH = 20
    private const val UDP_HEADER_LENGTH = 8
    private const val PROTOCOL_UDP = 17

    /** Renvoie le datagramme UDP contenu dans [buffer], ou null si ce n'en est pas un. */
    fun parseUdp(buffer: ByteArray, length: Int): UdpPacket? {
        if (length < HEADER_LENGTH + UDP_HEADER_LENGTH) return null
        val version = (buffer[0].toInt() ushr 4) and 0xF
        if (version != 4) return null
        val headerLength = (buffer[0].toInt() and 0xF) * 4
        if (headerLength < HEADER_LENGTH) return null
        val totalLength = buffer.u16(2)
        if (totalLength > length || totalLength < headerLength + UDP_HEADER_LENGTH) return null
        // Les fragments ne sont pas gérés : une requête DNS tient dans un seul paquet.
        if ((buffer.u16(6) and 0x3FFF) != 0) return null
        if ((buffer[9].toInt() and 0xFF) != PROTOCOL_UDP) return null
        val udpLength = buffer.u16(headerLength + 4)
        if (udpLength < UDP_HEADER_LENGTH || headerLength + udpLength > totalLength) return null
        return UdpPacket(
            sourceAddress = buffer.copyOfRange(12, 16),
            destinationAddress = buffer.copyOfRange(16, 20),
            sourcePort = buffer.u16(headerLength),
            destinationPort = buffer.u16(headerLength + 2),
            payload = buffer.copyOfRange(headerLength + UDP_HEADER_LENGTH, headerLength + udpLength),
        )
    }

    /** Construit un paquet IPv4/UDP complet, sommes de contrôle comprises. */
    fun buildUdp(
        source: ByteArray,
        sourcePort: Int,
        destination: ByteArray,
        destinationPort: Int,
        payload: ByteArray,
    ): ByteArray {
        val udpLength = UDP_HEADER_LENGTH + payload.size
        val packet = ByteArray(HEADER_LENGTH + udpLength)
        packet[0] = 0x45.toByte() // IPv4, en-tête de 20 octets
        packet.put16(2, packet.size)
        packet[6] = 0x40.toByte() // « ne pas fragmenter »
        packet[8] = 64.toByte() // durée de vie
        packet[9] = PROTOCOL_UDP.toByte()
        source.copyInto(packet, 12)
        destination.copyInto(packet, 16)
        packet.put16(10, checksum(packet, 0, HEADER_LENGTH))

        packet.put16(HEADER_LENGTH, sourcePort)
        packet.put16(HEADER_LENGTH + 2, destinationPort)
        packet.put16(HEADER_LENGTH + 4, udpLength)
        payload.copyInto(packet, HEADER_LENGTH + UDP_HEADER_LENGTH)
        val udpChecksum = udpChecksum(packet)
        packet.put16(HEADER_LENGTH + 6, if (udpChecksum == 0) 0xFFFF else udpChecksum)
        return packet
    }

    /** Somme de contrôle UDP : pseudo-en-tête IPv4 + en-tête UDP + données. */
    fun udpChecksum(packet: ByteArray): Int {
        val udpLength = packet.size - HEADER_LENGTH
        val pseudo = ByteArray(12 + udpLength)
        packet.copyInto(pseudo, 0, 12, 20) // adresses source et destination
        pseudo[9] = PROTOCOL_UDP.toByte()
        pseudo.put16(10, udpLength)
        packet.copyInto(pseudo, 12, HEADER_LENGTH, packet.size)
        return checksum(pseudo, 0, pseudo.size)
    }

    /** Somme de contrôle Internet (RFC 1071). */
    fun checksum(data: ByteArray, offset: Int, length: Int): Int {
        var sum = 0
        var i = offset
        val end = offset + length
        while (i + 1 < end) {
            sum += data.u16(i)
            i += 2
        }
        if (i < end) sum += (data[i].toInt() and 0xFF) shl 8
        while ((sum ushr 16) != 0) sum = (sum and 0xFFFF) + (sum ushr 16)
        return sum.inv() and 0xFFFF
    }
}
