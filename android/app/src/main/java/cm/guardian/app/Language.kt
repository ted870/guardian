package cm.guardian.app

import android.app.Activity
import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/**
 * Langue de l'appli : français ou anglais, au choix, indépendamment de la langue du téléphone.
 * Le choix est gardé dans les préférences et appliqué par GUARDIAN lui-même à chaque écran
 * et au service d'accessibilité (attachBaseContext), sur toutes les versions d'Android.
 */
object Language {
    const val FRENCH = "fr"
    const val ENGLISH = "en"
    private const val PREFS = "language"
    private const val KEY = "tag"

    private fun saved(context: Context): String? =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null)

    /** Langue affichée en ce moment. */
    fun current(context: Context): String {
        val language = saved(context) ?: context.resources.configuration.locales.get(0).language
        return if (language == ENGLISH) ENGLISH else FRENCH
    }

    /** Passe du français à l'anglais, ou l'inverse, et redessine l'écran tout de suite. */
    fun toggle(activity: Activity) {
        val next = if (current(activity) == ENGLISH) FRENCH else ENGLISH
        // commit() : le choix doit être enregistré avant que l'écran soit recréé.
        activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, next).commit()
        activity.recreate()
    }

    /** Applique la langue choisie au contexte d'un écran ou d'un service. */
    fun wrap(base: Context): Context {
        val tag = saved(base) ?: return base
        val locale = Locale.forLanguageTag(tag)
        Locale.setDefault(locale)
        val config = Configuration(base.resources.configuration)
        config.setLocale(locale)
        return base.createConfigurationContext(config)
    }
}
