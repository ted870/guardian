package cm.guardian.app.text

/**
 * Lexique de départ de la couche 2 (contenus sexuels explicites, insultes sexuelles).
 *
 * Chaque terme a un poids. Un écran est masqué quand la somme des poids des termes
 * DIFFÉRENTS trouvés atteint [TextFilter.THRESHOLD] :
 *  - poids 4 : suffit seul (vocabulaire pornographique sans autre sens) ;
 *  - poids 2 : explicite, mais peut apparaître dans une conversation ou une insulte ;
 *  - poids 1 : a aussi un sens ordinaire (biologie, animal, langage courant).
 *
 * Les termes sont écrits sous forme normalisée : minuscules, sans accents
 * (voir [TextFilter.normalize]).
 *
 * À FAIRE (données, ONGUENE Tedy) : faire valider et compléter la partie
 * camerounaise par des locuteurs, puis mesurer les faux blocages pendant la bêta.
 */
object Lexicon {

    val words: Map<String, Int> = buildMap {
        // Pornographie : français et anglais.
        for (w in listOf(
            "porno", "porn", "pornographie", "pornographique", "pornographic", "pornhub", "xvideos",
            "xnxx", "xhamster", "youporn", "redtube", "hentai", "blowjob", "cumshot", "nsfw", "sextape",
            "nudes", "camgirl", "milf", "gangbang", "bukkake",
        )) put(w, 4)
        for (w in listOf("sodomie", "partouze", "fellation", "cunnilingus")) put(w, 3)
        for (w in listOf(
            "baise", "niquer", "nique", "salope", "pute", "fuck", "fucking", "boobs", "tits", "horny",
            "orgasme", "orgasm", "masturbation", "masturber", "ejaculation", "erotique", "erotic", "anal",
            "striptease", "onlyfans",
        )) put(w, 2)
        for (w in listOf(
            "sexe", "sex", "sexy", "naked", "nue", "seins", "penis", "vagin", "bite", "chatte", "suce",
            "sucer", "putain", "baiser", "dick", "cock", "pussy", "escort",
        )) put(w, 1)

        // Cameroun (camfranglais, pidgin) : À VALIDER par des locuteurs.
        for (w in listOf("wolowoss", "wolowos", "nyass", "nyasser")) put(w, 2)
        put("bordelle", 1)
    }

    /** Expressions de plusieurs mots, normalisées. */
    val phrases: Map<String, Int> = mapOf(
        "sex tape" to 4,
        "video porno" to 4,
        "videos porno" to 4,
        "film porno" to 4,
        "free porn" to 4,
        "sexe gratuit" to 4,
        "sexe hard" to 4,
    )
}
