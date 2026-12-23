package cm.guardian.app.text

import java.text.Normalizer

/**
 * Classifieur de texte de départ de la couche 2 : lexique pondéré, sur le téléphone.
 * Le texte analysé n'est ni gardé ni envoyé. Un petit modèle entraîné (dossier ml/)
 * le remplacera ou le complétera.
 */
object TextFilter {
    /** Score à partir duquel un écran est masqué. */
    const val THRESHOLD = 4

    private val combiningMarks = Regex("\\p{Mn}+")
    private val repeatedLetters = Regex("(\\p{L})\\1{2,}")
    private val spaces = Regex("\\s+")
    private val tripleX = Regex("(^|[^\\p{L}])xxx+([^\\p{L}]|$)")

    /** [custom] : mots du parent, déjà normalisés (voir [CustomWords.terms]). */
    fun isHarmful(text: String, custom: Collection<String> = emptySet()): Boolean = score(text, custom) >= THRESHOLD

    /**
     * Somme des poids des termes différents trouvés dans [text]. Un mot du parent
     * ([custom], normalisé) atteint le seuil à lui seul.
     */
    fun score(text: String, custom: Collection<String> = emptySet()): Int {
        if (text.isBlank()) return 0
        val lower = text.lowercase()
        var total = if (tripleX.containsMatchIn(lower)) 4 else 0
        val normalized = normalize(text)
        val found = HashSet<String>()
        for (token in normalized.split(' ')) {
            val weight = Lexicon.words[token] ?: continue
            if (found.add(token)) total += weight
        }
        val padded = " $normalized "
        for ((phrase, weight) in Lexicon.phrases) {
            if (padded.contains(" $phrase ")) total += weight
        }
        // Mot ou expression entière seulement : « sexe » ne masque pas « Middlesex ».
        if (custom.any { padded.contains(" $it ") }) total += THRESHOLD
        return total
    }

    /**
     * Minuscules, sans accents, chiffres et symboles de substitution remplacés
     * (p0rn0 → porno), lettres répétées réduites (pooorn → porn), ponctuation retirée.
     */
    fun normalize(text: String): String {
        val withoutAccents = Normalizer.normalize(text.lowercase(), Normalizer.Form.NFD)
            .replace(combiningMarks, "")
        val mapped = StringBuilder(withoutAccents.length)
        for (c in withoutAccents) {
            mapped.append(
                when (c) {
                    '0' -> 'o'
                    '1' -> 'i'
                    '3' -> 'e'
                    '4' -> 'a'
                    '5' -> 's'
                    '@' -> 'a'
                    '$' -> 's'
                    else -> if (c.isLetter()) c else ' '
                },
            )
        }
        return mapped.toString()
            .replace(repeatedLetters, "$1")
            .replace(spaces, " ")
            .trim()
    }
}
