package cm.guardian.app.text

import android.content.Context

/**
 * Mots à bloquer choisis par le parent. Chacun suffit à masquer un écran.
 *
 * Deux listes :
 *  - les mots ajoutés dans l'appli, en mode Parent, sur ce téléphone ;
 *  - les mots ajoutés dans l'espace parent web, reçus à chaque synchronisation
 *    (ils se retirent depuis l'espace parent).
 * Les mots sont comparés sous forme normalisée (voir [TextFilter.normalize]),
 * comme le texte de l'écran : « TikTok », « tik-tok » et « TIKTOK » se valent.
 */
object CustomWords {
    const val MAX_WORDS = 100
    const val MAX_LENGTH = 40
    private const val MIN_LENGTH = 2

    private const val PREFS = "custom_words"
    private const val KEY_LOCAL = "local"
    private const val KEY_REMOTE = "remote"

    /** Formes normalisées des deux listes, pour le filtre. */
    @Volatile
    private var cache: Set<String>? = null

    enum class AddResult { ADDED, INVALID, ALREADY, FULL }

    /** Mots ajoutés sur ce téléphone, tels que le parent les a écrits. */
    fun local(context: Context): List<String> = read(context, KEY_LOCAL).sorted()

    /** Mots reçus de l'espace parent web. */
    fun remote(context: Context): List<String> = read(context, KEY_REMOTE).sorted()

    fun add(context: Context, input: String): AddResult {
        val word = clean(input) ?: return AddResult.INVALID
        val key = TextFilter.normalize(word)
        val local = read(context, KEY_LOCAL)
        val all = local + read(context, KEY_REMOTE)
        if (all.any { TextFilter.normalize(it) == key }) return AddResult.ALREADY
        if (local.size >= MAX_WORDS) return AddResult.FULL
        write(context, KEY_LOCAL, local + word)
        return AddResult.ADDED
    }

    fun remove(context: Context, word: String) {
        write(context, KEY_LOCAL, read(context, KEY_LOCAL) - word)
    }

    /** Remplace la liste reçue de l'espace parent. */
    fun setRemote(context: Context, words: List<String>) {
        val cleaned = words.mapNotNull { clean(it) }.take(MAX_WORDS).toSet()
        if (cleaned != read(context, KEY_REMOTE)) write(context, KEY_REMOTE, cleaned)
    }

    /** Toutes les formes normalisées, pour [TextFilter.score]. */
    fun terms(context: Context): Set<String> =
        cache ?: (read(context, KEY_LOCAL) + read(context, KEY_REMOTE))
            .map { TextFilter.normalize(it) }
            .filter { it.length >= MIN_LENGTH }
            .toSet()
            .also { cache = it }

    /** Espaces réduits, longueur limitée ; null si le mot est vide ou trop court une fois normalisé. */
    fun clean(input: String): String? {
        val word = input.replace(Regex("\\s+"), " ").trim().lowercase()
        if (word.length > MAX_LENGTH) return null
        return word.takeIf { TextFilter.normalize(it).length >= MIN_LENGTH }
    }

    private fun read(context: Context, key: String): Set<String> =
        prefs(context).getStringSet(key, emptySet())?.toSet() ?: emptySet()

    private fun write(context: Context, key: String, words: Set<String>) {
        prefs(context).edit().putStringSet(key, words).apply()
        cache = null
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
}
