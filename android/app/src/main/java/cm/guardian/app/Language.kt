package cm.guardian.app

import android.app.Activity
import android.app.LocaleManager
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import android.os.LocaleList
import java.util.Locale

/**
 * Langue de l'appli : français ou anglais, au choix, indépendamment de la langue du téléphone.
 * Android 13 et plus : réglage par appli du système (il vaut aussi pour le service
 * d'accessibilité). Avant : choix gardé dans les préférences et appliqué à chaque écran.
 */
object Language {
    const val FRENCH = "fr"
    const val ENGLISH = "en"
    private const val PREFS = "language"
    private const val KEY = "tag"

    /** Langue affichée en ce moment. */
    fun current(context: Context): String {
        val tag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.getSystemService(LocaleManager::class.java)?.applicationLocales?.get(0)?.language
        } else {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)
        }
        val language = tag ?: context.resources.configuration.locales.get(0).language
        return if (language == ENGLISH) ENGLISH else FRENCH
    }

    /** Passe du français à l'anglais, ou l'inverse, et redessine l'écran. */
    fun toggle(activity: Activity) {
        val next = if (current(activity) == ENGLISH) FRENCH else ENGLISH
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // Le système recrée lui-même les écrans ouverts.
            activity.getSystemService(LocaleManager::class.java)?.applicationLocales = LocaleList.forLanguageTags(next)
        } else {
            activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, next).apply()
            activity.recreate()
        }
    }

    /** Avant Android 13 : applique la langue choisie au contexte d'un écran (attachBaseContext). */
    fun wrap(base: Context): Context {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return base
        val tag = base.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null) ?: return base
        val locale = Locale.forLanguageTag(tag)
        Locale.setDefault(locale)
        val config = Configuration(base.resources.configuration)
        config.setLocale(locale)
        return base.createConfigurationContext(config)
    }
}
