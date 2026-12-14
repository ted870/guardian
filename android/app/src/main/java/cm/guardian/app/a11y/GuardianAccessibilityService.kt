package cm.guardian.app.a11y

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import cm.guardian.app.parent.ParentSession
import cm.guardian.app.parent.ProtectionEvents
import cm.guardian.app.parent.ProtectionState
import cm.guardian.app.text.CustomWords
import cm.guardian.app.text.TextFilter
import java.util.concurrent.atomic.AtomicInteger

/**
 * Couche 2 : lit le texte affiché à l'écran, sur le téléphone, pour
 *  1. masquer un écran au contenu sexuel explicite ;
 *  2. protéger les réglages qui permettraient de supprimer ou de couper GUARDIAN.
 * Rien n'est enregistré ni envoyé. En mode Parent, rien n'est bloqué.
 */
class GuardianAccessibilityService : AccessibilityService() {

    companion object {
        private const val TAG = "GuardianA11y"
        /** Délai de regroupement : un seul examen pour une rafale d'événements. */
        private const val SCAN_DELAY_MS = 350L

        @Volatile
        var isRunning = false
            private set

        /** Écrans masqués depuis le démarrage du service. */
        val hiddenScreens = AtomicInteger()
    }

    private val handler = Handler(Looper.getMainLooper())
    private var scanScheduled = false
    private lateinit var overlay: BlockOverlay
    private var homeApp: String? = null
    private var homeCheckedAt = 0L

    private val scan = Runnable {
        scanScheduled = false
        scanScreen()
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        overlay = BlockOverlay(this) { reason -> leave(reason) }
        isRunning = true
        Log.i(TAG, "Lecture de l'écran activée")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        val source = event?.packageName?.toString() ?: return
        if (source == packageName) return // nos propres fenêtres
        if (!scanScheduled) {
            scanScheduled = true
            handler.postDelayed(scan, SCAN_DELAY_MS)
        }
    }

    override fun onInterrupt() = Unit

    override fun onUnbind(intent: Intent?): Boolean {
        // Service coupé dans les paramètres : le parent en sera averti.
        if (!ParentSession.isOpen) ProtectionEvents(this).recordCut()
        stop()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        stop()
        super.onDestroy()
    }

    private fun stop() {
        isRunning = false
        handler.removeCallbacks(scan)
        if (::overlay.isInitialized) overlay.hide()
    }

    private fun scanScreen() {
        if (ParentSession.isOpen) {
            overlay.hide()
            return
        }
        val root = try {
            rootInActiveWindow
        } catch (e: RuntimeException) {
            null
        } ?: return
        val app = root.packageName?.toString()
        if (app == null || app == packageName) {
            ScreenText.collect(root) // libère les nœuds
            overlay.hide()
            return
        }
        val text = ScreenText.collect(root)
        val reason = when {
            // Les réglages de GUARDIAN restent protégés, même pendant une pause.
            ProtectedScreens.isProtected(app, text) -> BlockReason.PROTECTED_SETTING
            ProtectionState.isPaused(this) -> null
            // L'écran d'accueil n'affiche que des noms d'applis : un mot du parent comme
            // « TikTok » le masquerait et rendrait le téléphone inutilisable.
            app == homePackage() -> null
            TextFilter.isHarmful(text, CustomWords.terms(this)) -> BlockReason.CONTENT
            else -> null
        }
        if (reason == null) {
            overlay.hide()
        } else if (!overlay.isShown) {
            hiddenScreens.incrementAndGet()
            overlay.show(reason)
        } else {
            overlay.show(reason)
        }
    }

    /** Appli d'écran d'accueil du téléphone (vérifiée de nouveau chaque minute). */
    @Suppress("DEPRECATION")
    private fun homePackage(): String? {
        val now = SystemClock.elapsedRealtime()
        if (homeCheckedAt == 0L || now - homeCheckedAt > 60_000L) {
            homeCheckedAt = now
            val home = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
            homeApp = try {
                packageManager.resolveActivity(home, PackageManager.MATCH_DEFAULT_ONLY)?.activityInfo?.packageName
            } catch (e: RuntimeException) {
                null
            }
        }
        return homeApp
    }

    /** Bouton de l'écran de blocage : revenir en arrière, ou quitter les réglages. */
    private fun leave(reason: BlockReason) {
        overlay.hide()
        performGlobalAction(if (reason == BlockReason.CONTENT) GLOBAL_ACTION_BACK else GLOBAL_ACTION_HOME)
        // Vérifier de nouveau une fois l'écran changé.
        handler.postDelayed(scan, 600)
    }
}
