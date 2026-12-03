package cm.guardian.app.a11y

/**
 * Écrans qui permettraient à l'enfant de supprimer ou de couper GUARDIAN :
 * les paramètres d'Android et l'installateur d'applis, dès qu'ils parlent de GUARDIAN
 * (fiche de l'appli, désinstallation, arrêt forcé, VPN, accessibilité).
 * Ils ne s'ouvrent qu'en mode Parent.
 */
object ProtectedScreens {
    const val APP_LABEL = "GUARDIAN"

    private val systemPackages = setOf(
        "com.android.settings",
        "com.samsung.android.settings",
        "com.google.android.packageinstaller",
        "com.android.packageinstaller",
        "com.samsung.android.packageinstaller",
        "com.google.android.permissioncontroller",
        // Fenêtre « VPN activé – Déconnecter » ouverte depuis la notification.
        "com.android.vpndialogs",
    )

    fun isProtected(packageName: String, screenText: String): Boolean =
        packageName in systemPackages && screenText.contains(APP_LABEL, ignoreCase = true)
}
