package cm.guardian.app.net

/** Lit un entier non signé de 16 bits (ordre réseau) à la position [index]. */
fun ByteArray.u16(index: Int): Int =
    ((this[index].toInt() and 0xFF) shl 8) or (this[index + 1].toInt() and 0xFF)

/** Écrit un entier de 16 bits (ordre réseau) à la position [index]. */
fun ByteArray.put16(index: Int, value: Int) {
    this[index] = (value ushr 8).toByte()
    this[index + 1] = value.toByte()
}
