package cm.guardian.app.dns

import cm.guardian.app.net.put16
import cm.guardian.app.net.u16
import java.io.ByteArrayOutputStream

/** La question d'une requête DNS. [questionEnd] marque la fin de la question dans le message. */
class DnsQuestion(val id: Int, val name: String, val type: Int, val questionEnd: Int)

/** Lecture et fabrication des messages DNS dont le filtrage a besoin (RFC 1035). */
object Dns {
    const val TYPE_A = 1
    const val TYPE_AAAA = 28
    const val RCODE_SERVFAIL = 2
    const val RCODE_NXDOMAIN = 3

    private const val CLASS_IN = 1
    private const val HEADER_LENGTH = 12
    private const val MAX_NAME_LENGTH = 253

    /** Lit la question d'une requête, ou renvoie null si le message n'est pas une requête simple. */
    fun parseQuery(message: ByteArray): DnsQuestion? {
        if (message.size < HEADER_LENGTH) return null
        if ((message.u16(2) and 0x8000) != 0) return null // c'est une réponse
        if (message.u16(4) != 1) return null // une seule question
        val name = StringBuilder()
        var i = HEADER_LENGTH
        while (true) {
            if (i >= message.size) return null
            val labelLength = message[i].toInt() and 0xFF
            if (labelLength == 0) {
                i++
                break
            }
            if ((labelLength and 0xC0) != 0) return null // pas de compression dans une question
            if (i + 1 + labelLength > message.size) return null
            if (name.isNotEmpty()) name.append('.')
            name.append(String(message, i + 1, labelLength, Charsets.US_ASCII))
            if (name.length > MAX_NAME_LENGTH) return null
            i += 1 + labelLength
        }
        if (i + 4 > message.size) return null
        return DnsQuestion(
            id = message.u16(0),
            name = name.toString().lowercase(),
            type = message.u16(i),
            questionEnd = i + 4,
        )
    }

    /** Fabrique une requête récursive pour [name] et [type]. */
    fun buildQuery(id: Int, name: String, type: Int): ByteArray {
        val out = ByteArrayOutputStream()
        val header = ByteArray(HEADER_LENGTH)
        header.put16(0, id)
        header.put16(2, 0x0100) // récursion demandée
        header.put16(4, 1)
        out.write(header)
        writeName(out, name)
        out.write16(type)
        out.write16(CLASS_IN)
        return out.toByteArray()
    }

    /** Réponse sans aucune adresse, avec un code d'erreur (par exemple NXDOMAIN pour un site bloqué). */
    fun errorResponse(query: ByteArray, question: DnsQuestion, rcode: Int): ByteArray =
        response(query, question, rcode, emptyList(), ttl = 0)

    /**
     * Réponse qui associe le nom demandé aux [addresses] (4 octets pour A, 16 pour AAAA).
     * Une liste vide donne une réponse « aucune donnée », sans erreur.
     */
    fun addressResponse(query: ByteArray, question: DnsQuestion, addresses: List<ByteArray>, ttl: Int): ByteArray =
        response(query, question, rcode = 0, addresses, ttl)

    /** Extrait les adresses A ou AAAA d'une réponse reçue du serveur. */
    fun answerAddresses(response: ByteArray, type: Int): List<ByteArray> {
        val expectedLength = when (type) {
            TYPE_A -> 4
            TYPE_AAAA -> 16
            else -> return emptyList()
        }
        if (response.size < HEADER_LENGTH) return emptyList()
        if ((response.u16(2) and 0x000F) != 0) return emptyList() // erreur du serveur
        val questionCount = response.u16(4)
        val answerCount = response.u16(6)
        var i = HEADER_LENGTH
        repeat(questionCount) { i = skipName(response, i) + 4 }
        val addresses = mutableListOf<ByteArray>()
        repeat(answerCount) {
            i = skipName(response, i)
            if (i + 10 > response.size) return addresses
            val recordType = response.u16(i)
            val dataLength = response.u16(i + 8)
            val dataStart = i + 10
            if (dataStart + dataLength > response.size) return addresses
            if (recordType == type && dataLength == expectedLength) {
                addresses += response.copyOfRange(dataStart, dataStart + dataLength)
            }
            i = dataStart + dataLength
        }
        return addresses
    }

    private fun response(
        query: ByteArray,
        question: DnsQuestion,
        rcode: Int,
        addresses: List<ByteArray>,
        ttl: Int,
    ): ByteArray {
        val out = ByteArrayOutputStream()
        val header = ByteArray(HEADER_LENGTH)
        header.put16(0, question.id)
        // Réponse (QR), même opcode et même RD que la requête, récursion disponible (RA).
        val flags = 0x8000 or (query.u16(2) and 0x7900) or 0x0080 or (rcode and 0xF)
        header.put16(2, flags)
        header.put16(4, 1)
        header.put16(6, addresses.size)
        out.write(header)
        out.write(query, HEADER_LENGTH, question.questionEnd - HEADER_LENGTH)
        for (address in addresses) {
            out.write16(0xC00C) // pointeur vers le nom de la question
            out.write16(if (address.size == 4) TYPE_A else TYPE_AAAA)
            out.write16(CLASS_IN)
            out.write16(ttl ushr 16)
            out.write16(ttl and 0xFFFF)
            out.write16(address.size)
            out.write(address)
        }
        return out.toByteArray()
    }

    /** Position juste après un nom (compressé ou non) commençant à [start]. */
    private fun skipName(message: ByteArray, start: Int): Int {
        var i = start
        while (i < message.size) {
            val length = message[i].toInt() and 0xFF
            if (length == 0) return i + 1
            if ((length and 0xC0) == 0xC0) return i + 2
            i += 1 + length
        }
        return message.size
    }

    private fun writeName(out: ByteArrayOutputStream, name: String) {
        for (label in name.trimEnd('.').split('.')) {
            val bytes = label.toByteArray(Charsets.US_ASCII)
            require(bytes.size in 1..63) { "Étiquette DNS invalide : $label" }
            out.write(bytes.size)
            out.write(bytes)
        }
        out.write(0)
    }

    private fun ByteArrayOutputStream.write16(value: Int) {
        write((value ushr 8) and 0xFF)
        write(value and 0xFF)
    }
}
