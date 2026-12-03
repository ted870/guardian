package cm.guardian.app

import android.app.Activity
import android.content.Intent
import android.net.ConnectivityManager
import android.net.VpnService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.widget.Button
import android.widget.TextView
import cm.guardian.app.vpn.GuardianVpnService

/** Écran principal : activer ou couper la protection, voir ce qu'elle a fait. */
class MainActivity : Activity() {

    companion object {
        private const val REQUEST_VPN = 1
        private const val REFRESH_MS = 1000L
    }

    private lateinit var status: TextView
    private lateinit var counters: TextView
    private lateinit var privateDnsWarning: TextView
    private lateinit var toggle: Button
    private lateinit var checkButton: Button
    private lateinit var checkResult: TextView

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
        status = findViewById(R.id.status)
        counters = findViewById(R.id.counters)
        privateDnsWarning = findViewById(R.id.private_dns_warning)
        toggle = findViewById(R.id.toggle)
        toggle.setOnClickListener { onToggle() }
        checkButton = findViewById(R.id.check)
        checkResult = findViewById(R.id.check_result)
        checkButton.setOnClickListener { onCheck() }
    }

    override fun onResume() {
        super.onResume()
        handler.post(refresher)
    }

    override fun onPause() {
        handler.removeCallbacks(refresher)
        super.onPause()
    }

    private fun onToggle() {
        if (GuardianVpnService.isRunning) {
            startService(serviceIntent(GuardianVpnService.ACTION_STOP))
        } else {
            // Android demande une fois l'accord de l'utilisateur pour créer un VPN.
            val consent = VpnService.prepare(this)
            if (consent != null) {
                startActivityForResult(consent, REQUEST_VPN)
            } else {
                startService(serviceIntent(GuardianVpnService.ACTION_START))
            }
        }
        handler.postDelayed({ render() }, 300)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQUEST_VPN && resultCode == RESULT_OK) {
            startService(serviceIntent(GuardianVpnService.ACTION_START))
        }
    }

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
                    line(R.string.check_youtube, youtube),
                    line(R.string.check_google, google),
                ).joinToString("\n")
            }
        }.start()
    }

    private fun line(serviceName: Int, result: CheckResult): String {
        val verdict = when (result) {
            CheckResult.PROTECTED -> R.string.check_protected
            CheckResult.NOT_PROTECTED -> R.string.check_not_protected
            CheckResult.UNKNOWN -> R.string.check_unknown
        }
        return getString(serviceName) + " : " + getString(verdict)
    }

    private fun serviceIntent(action: String) =
        Intent(this, GuardianVpnService::class.java).setAction(action)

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
        privateDnsWarning.visibility = if (isStrictPrivateDnsOn()) View.VISIBLE else View.GONE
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
