package cm.guardian.app

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.net.ConnectivityManager
import android.net.VpnService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.InputType
import android.text.format.DateFormat
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import cm.guardian.app.a11y.GuardianAccessibilityService
import cm.guardian.app.gestures.GestureCollectionActivity
import cm.guardian.app.parent.ParentPin
import cm.guardian.app.parent.ParentSession
import cm.guardian.app.parent.PinCheck
import cm.guardian.app.parent.PinHash
import cm.guardian.app.parent.ProtectionEvents
import cm.guardian.app.vpn.GuardianVpnService
import java.util.Date

/**
 * Écran principal. Activer la protection est libre ; la couper, changer le code
 * ou les réglages demande le mode Parent, ouvert par le code parent.
 */
class MainActivity : Activity() {

    companion object {
        private const val REQUEST_VPN = 1
        private const val REFRESH_MS = 1000L
    }

    private lateinit var pin: ParentPin
    private lateinit var events: ProtectionEvents

    private lateinit var status: TextView
    private lateinit var counters: TextView
    private lateinit var screenStatus: TextView
    private lateinit var privateDnsWarning: TextView
    private lateinit var toggle: Button
    private lateinit var checkButton: Button
    private lateinit var checkResult: TextView
    private lateinit var cutWarning: TextView
    private lateinit var parentStatus: TextView
    private lateinit var parentOpen: Button
    private lateinit var parentPanel: LinearLayout
    private lateinit var alwaysOnStatus: TextView

    private val handler = Handler(Looper.getMainLooper())
    private val refresher = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, REFRESH_MS)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        pin = ParentPin(this)
        events = ProtectionEvents(this)

        status = findViewById(R.id.status)
        counters = findViewById(R.id.counters)
        screenStatus = findViewById(R.id.screen_status)
        privateDnsWarning = findViewById(R.id.private_dns_warning)
        toggle = findViewById(R.id.toggle)
        checkButton = findViewById(R.id.check)
        checkResult = findViewById(R.id.check_result)
        cutWarning = findViewById(R.id.cut_warning)
        parentStatus = findViewById(R.id.parent_status)
        parentOpen = findViewById(R.id.parent_open)
        parentPanel = findViewById(R.id.parent_panel)
        alwaysOnStatus = findViewById(R.id.always_on_status)

        toggle.setOnClickListener { onToggle() }
        checkButton.setOnClickListener { onCheck() }
        parentOpen.setOnClickListener { askPin { render() } }
        findViewById<Button>(R.id.change_pin).setOnClickListener { createPin(R.string.pin_change_title) {} }
        findViewById<Button>(R.id.always_on).setOnClickListener { showAlwaysOnGuide() }
        findViewById<Button>(R.id.screen_setup).setOnClickListener { showScreenConsent() }
        findViewById<Button>(R.id.gestures).setOnClickListener {
            requireParent { startActivity(Intent(this, GestureCollectionActivity::class.java)) }
        }
        findViewById<Button>(R.id.parent_close).setOnClickListener {
            ParentSession.close()
            render()
        }
    }

    override fun onResume() {
        super.onResume()
        handler.post(refresher)
    }

    override fun onPause() {
        handler.removeCallbacks(refresher)
        super.onPause()
    }

    // --- Protection -------------------------------------------------------

    private fun onToggle() {
        when {
            GuardianVpnService.isRunning -> requireParent { stopProtection() }
            !pin.isSet -> createPin(R.string.pin_create_title) { startProtection() }
            else -> startProtection()
        }
    }

    private fun startProtection() {
        // Android demande une fois l'accord de l'utilisateur pour créer un VPN.
        val consent = VpnService.prepare(this)
        if (consent != null) {
            startActivityForResult(consent, REQUEST_VPN)
        } else {
            startService(serviceIntent(GuardianVpnService.ACTION_START))
        }
        handler.postDelayed({ render() }, 300)
    }

    private fun stopProtection() {
        startService(serviceIntent(GuardianVpnService.ACTION_STOP))
        handler.postDelayed({ render() }, 300)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_VPN && resultCode == RESULT_OK) {
            startService(serviceIntent(GuardianVpnService.ACTION_START))
        }
    }

    private fun serviceIntent(action: String) =
        Intent(this, GuardianVpnService::class.java).setAction(action)

    /** Interroge le DNS comme le ferait une appli, et montre si le filtrage agit. */
    private fun onCheck() {
        checkButton.isEnabled = false
        checkResult.visibility = View.VISIBLE
        checkResult.setText(R.string.check_running)
        Thread {
            val youtube = ProtectionCheck.youtube()
            val google = ProtectionCheck.google()
            runOnUiThread {
                checkButton.isEnabled = true
                checkResult.text = listOf(
                    checkLine(R.string.check_youtube, youtube),
                    checkLine(R.string.check_google, google),
                ).joinToString("\n")
            }
        }.start()
    }

    private fun checkLine(serviceName: Int, result: CheckResult): String {
        val verdict = when (result) {
            CheckResult.PROTECTED -> R.string.check_protected
            CheckResult.NOT_PROTECTED -> R.string.check_not_protected
            CheckResult.UNKNOWN -> R.string.check_unknown
        }
        return getString(serviceName) + " : " + getString(verdict)
    }

    // --- Mode Parent ------------------------------------------------------

    /** Exécute [action] si le mode Parent est ouvert, sinon demande d'abord le code. */
    private fun requireParent(action: () -> Unit) {
        if (ParentSession.isOpen || !pin.isSet) action() else askPin(action)
    }

    private fun askPin(onSuccess: () -> Unit) {
        if (!pin.isSet) {
            createPin(R.string.pin_create_title, onSuccess)
            return
        }
        val field = pinField(R.string.pin_hint)
        AlertDialog.Builder(this)
            .setTitle(R.string.pin_enter_title)
            .setView(wrap(field))
            .setPositiveButton(R.string.ok) { _, _ ->
                when (val result = pin.check(field.text.toString())) {
                    PinCheck.Correct -> {
                        ParentSession.open()
                        onSuccess()
                        render()
                    }
                    is PinCheck.Wrong -> toast(getString(R.string.pin_wrong, result.attemptsLeft))
                    is PinCheck.Locked -> toast(getString(R.string.pin_locked, result.secondsLeft))
                }
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    /** Création ou changement du code parent : deux saisies identiques de 4 à 8 chiffres. */
    private fun createPin(title: Int, onSuccess: () -> Unit) {
        val first = pinField(R.string.pin_new_hint)
        val second = pinField(R.string.pin_confirm_hint)
        val fields = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(first)
            addView(second)
        }
        AlertDialog.Builder(this)
            .setTitle(title)
            .setMessage(R.string.pin_create_message)
            .setView(wrap(fields))
            .setPositiveButton(R.string.ok) { _, _ ->
                val code = first.text.toString()
                when {
                    !PinHash.isValid(code) -> toast(getString(R.string.pin_invalid))
                    code != second.text.toString() -> toast(getString(R.string.pin_mismatch))
                    else -> {
                        pin.set(code)
                        ParentSession.open()
                        toast(getString(R.string.pin_saved))
                        onSuccess()
                        render()
                    }
                }
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    /** Avertissement et consentement exigés par Google Play avant d'activer l'accessibilité. */
    private fun showScreenConsent() {
        AlertDialog.Builder(this)
            .setTitle(R.string.screen_consent_title)
            .setMessage(R.string.screen_consent_message)
            .setPositiveButton(R.string.screen_consent_accept) { _, _ -> showScreenGuide() }
            .setNegativeButton(R.string.screen_consent_refuse, null)
            .show()
    }

    private fun showScreenGuide() {
        AlertDialog.Builder(this)
            .setTitle(R.string.screen_guide_title)
            .setMessage(R.string.screen_guide_message)
            .setPositiveButton(R.string.screen_guide_open) { _, _ ->
                startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            }
            .setNeutralButton(R.string.screen_guide_restricted) { _, _ ->
                startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")),
                )
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    private fun showAlwaysOnGuide() {
        AlertDialog.Builder(this)
            .setTitle(R.string.always_on_title)
            .setMessage(R.string.always_on_guide)
            .setPositiveButton(R.string.always_on_open_settings) { _, _ ->
                startActivity(Intent(Settings.ACTION_VPN_SETTINGS))
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    private fun pinField(hint: Int) = EditText(this).apply {
        setHint(hint)
        inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
    }

    private fun wrap(view: View): View {
        val padding = (20 * resources.displayMetrics.density).toInt()
        return LinearLayout(this).apply {
            setPadding(padding, padding / 2, padding, 0)
            addView(view, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
        }
    }

    private fun toast(message: String) = Toast.makeText(this, message, Toast.LENGTH_LONG).show()

    // --- Affichage --------------------------------------------------------

    private fun render() {
        val running = GuardianVpnService.isRunning
        status.setText(if (running) R.string.status_on else R.string.status_off)
        status.setTextColor(if (running) 0xFF1B7F3A.toInt() else 0xFFB3261E.toInt())
        toggle.setText(if (running) R.string.action_stop else R.string.action_start)
        counters.text = if (running) {
            getString(
                R.string.counters,
                GuardianVpnService.queries.get(),
                GuardianVpnService.rewritten.get(),
                GuardianVpnService.blocked.get(),
            )
        } else {
            getString(R.string.counters_off)
        }
        val screenOn = GuardianAccessibilityService.isRunning
        screenStatus.text = if (screenOn) {
            getString(R.string.screen_on, GuardianAccessibilityService.hiddenScreens.get())
        } else {
            getString(R.string.screen_off)
        }
        screenStatus.setTextColor(if (screenOn) 0xFF1B7F3A.toInt() else 0xFFB3261E.toInt())
        privateDnsWarning.visibility = if (isStrictPrivateDnsOn()) View.VISIBLE else View.GONE

        val cutAt = events.lastCutAt
        cutWarning.visibility = if (cutAt != null) View.VISIBLE else View.GONE
        if (cutAt != null) {
            val date = Date(cutAt)
            cutWarning.text = getString(
                R.string.cut_warning,
                DateFormat.getDateFormat(this).format(date),
                DateFormat.getTimeFormat(this).format(date),
            )
        }

        val parentMode = ParentSession.isOpen
        parentOpen.visibility = if (parentMode) View.GONE else View.VISIBLE
        parentPanel.visibility = if (parentMode) View.VISIBLE else View.GONE
        parentStatus.text = when {
            !pin.isSet -> getString(R.string.parent_no_pin)
            parentMode -> getString(R.string.parent_open_for, ParentSession.minutesLeft)
            else -> getString(R.string.parent_closed)
        }
        if (parentMode) {
            // Le parent a vu l'alerte de coupure : elle disparaît.
            if (cutAt != null) events.acknowledge()
            alwaysOnStatus.text = alwaysOnText(running)
        }
    }

    private fun alwaysOnText(running: Boolean): String = when {
        Build.VERSION.SDK_INT < Build.VERSION_CODES.Q -> getString(R.string.always_on_unknown)
        !running -> getString(R.string.always_on_needs_running)
        GuardianVpnService.lockdownEnabled == true -> getString(R.string.always_on_lockdown_warning)
        GuardianVpnService.alwaysOnEnabled == true -> getString(R.string.always_on_yes)
        else -> getString(R.string.always_on_no)
    }

    /**
     * Le « DNS privé » d'Android réglé sur un nom de serveur contourne le filtrage.
     * On prévient alors le parent pour qu'il le désactive.
     */
    private fun isStrictPrivateDnsOn(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return false
        val connectivity = getSystemService(ConnectivityManager::class.java) ?: return false
        @Suppress("DEPRECATION")
        return connectivity.allNetworks.any { network ->
            connectivity.getLinkProperties(network)?.privateDnsServerName != null
        }
    }
}
