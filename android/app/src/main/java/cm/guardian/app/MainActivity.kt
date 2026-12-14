package cm.guardian.app

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.net.ConnectivityManager
import android.net.VpnService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.text.InputFilter
import android.text.InputType
import android.text.format.DateFormat
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import cm.guardian.app.a11y.GuardianAccessibilityService
import cm.guardian.app.dns.SiteAllowList
import cm.guardian.app.gestures.GestureCollectionActivity
import cm.guardian.app.parent.ParentPin
import cm.guardian.app.parent.ParentSession
import cm.guardian.app.parent.PinCheck
import cm.guardian.app.parent.PinHash
import cm.guardian.app.parent.ProtectionEvents
import cm.guardian.app.parent.ProtectionState
import cm.guardian.app.remote.RemoteApi
import cm.guardian.app.remote.RemoteException
import cm.guardian.app.remote.RemoteRequest
import cm.guardian.app.remote.RemoteStore
import cm.guardian.app.remote.RemoteSync
import cm.guardian.app.remote.SyncResult
import cm.guardian.app.text.CustomWords
import cm.guardian.app.vpn.GuardianVpnService
import java.io.IOException
import java.util.Date
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Écran principal. Activer la protection est libre ; la couper, changer le code
 * ou les réglages demande le mode Parent, ouvert par le code parent ou, à distance,
 * par un accord du parent depuis son propre téléphone.
 */
class MainActivity : Activity() {

    companion object {
        private const val REQUEST_VPN = 1
        private const val REFRESH_MS = 1000L

        /** Pendant qu'une demande attend une réponse, on interroge le serveur souvent. */
        private const val SYNC_WAITING_MS = 3000L
        private const val SYNC_IDLE_MS = 60_000L
    }

    private lateinit var pin: ParentPin
    private lateinit var events: ProtectionEvents
    private lateinit var remote: RemoteStore

    private lateinit var askPanel: LinearLayout
    private lateinit var askStatus: TextView
    private lateinit var linkStatus: TextView
    private lateinit var linkButton: Button

    /** Demandes récentes de ce téléphone, et leur dernier état connu (pour annoncer les réponses). */
    private var requests: List<RemoteRequest> = emptyList()
    private val knownStatuses = HashMap<String, String>()
    private var lastSyncAt = 0L
    private val syncing = AtomicBoolean(false)

    private lateinit var status: TextView
    private lateinit var statusDetail: TextView
    private lateinit var statusIcon: ImageView
    /** État affiché dans l'en-tête : protégé, en pause (parent), ou non protégé. */
    private var shownState: Int? = null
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
            maybeSync()
            handler.postDelayed(this, REFRESH_MS)
        }
    }

    override fun attachBaseContext(newBase: Context) {
        // Langue choisie dans l'appli (français ou anglais).
        super.attachBaseContext(Language.wrap(newBase))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        pin = ParentPin(this)
        events = ProtectionEvents(this)
        remote = RemoteStore(this)

        status = findViewById(R.id.status)
        statusDetail = findViewById(R.id.status_detail)
        statusIcon = findViewById(R.id.status_icon)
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
        askPanel = findViewById(R.id.ask_panel)
        askStatus = findViewById(R.id.ask_status)
        linkStatus = findViewById(R.id.link_status)
        linkButton = findViewById(R.id.link_parent)

        findViewById<Button>(R.id.ask_parent_mode).setOnClickListener { askDialog(RemoteRequest.KIND_PARENT_MODE) }
        findViewById<Button>(R.id.ask_site).setOnClickListener { askDialog(RemoteRequest.KIND_SITE) }
        linkButton.setOnClickListener {
            requireParent { if (remote.isPaired) confirmUnlink() else linkDialog() }
        }
        findViewById<View>(R.id.language_switch).setOnClickListener { Language.toggle(this) }
        findViewById<TextView>(R.id.footer).text = getString(R.string.footer, appVersion())
        toggle.setOnClickListener { onToggle() }
        checkButton.setOnClickListener { onCheck() }
        parentOpen.setOnClickListener { askPin { render() } }
        findViewById<Button>(R.id.change_pin).setOnClickListener { createPin(R.string.pin_change_title) {} }
        findViewById<Button>(R.id.always_on).setOnClickListener { showAlwaysOnGuide() }
        findViewById<Button>(R.id.screen_setup).setOnClickListener { showScreenConsent() }
        findViewById<Button>(R.id.blocked_words).setOnClickListener { requireParent { showWords() } }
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
        lastSyncAt = 0L // nouvelles du parent dès l'ouverture
        handler.post(refresher)
    }

    override fun onPause() {
        handler.removeCallbacks(refresher)
        super.onPause()
    }

    // --- Protection -------------------------------------------------------

    private fun onToggle() {
        when {
            GuardianVpnService.isProtecting(this) -> requireParent { stopProtection() }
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
            .apply {
                // Sans code : le parent accepte depuis son propre téléphone.
                if (remote.isPaired) {
                    setNeutralButton(R.string.pin_ask_parent) { _, _ -> askDialog(RemoteRequest.KIND_PARENT_MODE) }
                }
            }
            .show()
    }

    // --- Approbation à distance -----------------------------------------------

    /** Interroge le serveur : souvent pendant une attente, rarement sinon. */
    private fun maybeSync() {
        if (!remote.isPaired) return
        val waiting = requests.any { it.status == RemoteRequest.PENDING }
        val interval = if (waiting) SYNC_WAITING_MS else SYNC_IDLE_MS
        val now = SystemClock.elapsedRealtime()
        if (lastSyncAt != 0L && now - lastSyncAt < interval) return
        if (!syncing.compareAndSet(false, true)) return
        lastSyncAt = now
        val context = applicationContext
        Thread({
            val result = runCatching { RemoteSync.sync(context) }
            runOnUiThread {
                syncing.set(false)
                result.onSuccess { onSynced(it) }
                result.onFailure { error ->
                    if (error is RemoteException && error.status == 401) {
                        requests = emptyList()
                        toast(getString(R.string.unlinked_by_parent))
                        render()
                    }
                }
            }
        }, "guardian-sync").start()
    }

    private fun onSynced(result: SyncResult) {
        val appliedNow = result.applied.map { it.id }.toSet()
        result.applied.forEach { announceApproved(it) }
        for (request in result.requests) {
            val before = knownStatuses.put(request.id, request.status)
            if (before != RemoteRequest.PENDING) continue
            when (request.status) {
                // Accord déjà appliqué par la protection en arrière-plan : on l'annonce aussi.
                RemoteRequest.APPROVED -> if (request.id !in appliedNow) announceApproved(request)
                RemoteRequest.REFUSED -> toast(getString(R.string.ask_refused_toast, requestLabel(request)))
            }
        }
        requests = result.requests
        render()
    }

    private fun announceApproved(request: RemoteRequest) {
        toast(
            if (request.isParentMode) {
                getString(R.string.ask_approved_parent_mode, request.minutes)
            } else {
                getString(R.string.ask_approved_site, request.site ?: "")
            },
        )
    }

    private fun requestLabel(request: RemoteRequest): String =
        if (request.isParentMode) getString(R.string.ask_what_parent_mode) else getString(R.string.ask_what_site, request.site ?: "")

    private fun askStatusText(): String {
        val latest = requests.firstOrNull() ?: return getString(R.string.ask_idle)
        val label = requestLabel(latest)
        return when (latest.status) {
            RemoteRequest.PENDING -> getString(R.string.ask_pending, label)
            RemoteRequest.APPROVED -> getString(R.string.ask_approved, label)
            RemoteRequest.REFUSED -> getString(R.string.ask_refused, label)
            else -> getString(R.string.ask_expired, label)
        }
    }

    /** L'enfant demande d'ouvrir le mode Parent ou de débloquer un site. */
    private fun askDialog(kind: String) {
        val isSite = kind == RemoteRequest.KIND_SITE
        val siteField = EditText(this).apply {
            setHint(R.string.ask_site_hint)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            isSingleLine = true
        }
        val reasonField = EditText(this).apply {
            setHint(R.string.ask_reason_hint)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
            filters = arrayOf(InputFilter.LengthFilter(140))
        }
        val fields = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            if (isSite) addView(siteField)
            addView(reasonField)
        }
        AlertDialog.Builder(this)
            .setTitle(if (isSite) R.string.ask_site_title else R.string.ask_parent_mode_title)
            .setMessage(if (isSite) R.string.ask_site_message else R.string.ask_parent_mode_message)
            .setView(wrap(fields))
            .setPositiveButton(R.string.ask_send) { _, _ ->
                val site = if (isSite) SiteAllowList.normalize(siteField.text.toString()) else null
                if (isSite && site == null) {
                    toast(getString(R.string.ask_site_invalid))
                } else {
                    sendRequest(kind, site, reasonField.text.toString().trim())
                }
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    private fun sendRequest(kind: String, site: String?, message: String) {
        val context = applicationContext
        Thread({
            val result = runCatching { RemoteSync.ask(context, kind, site, message) }
            runOnUiThread {
                result.onSuccess {
                    toast(getString(R.string.ask_sent))
                    lastSyncAt = 0L // le statut « en attente » s'affiche tout de suite
                    maybeSync()
                }
                result.onFailure { toast(getString(R.string.ask_failed, errorText(it))) }
            }
        }, "guardian-ask").start()
    }

    /** Relie ce téléphone à l'espace parent avec le code à 6 chiffres. */
    private fun linkDialog() {
        val codeField = EditText(this).apply {
            setHint(R.string.link_code_hint)
            inputType = InputType.TYPE_CLASS_NUMBER
            filters = arrayOf(InputFilter.LengthFilter(6))
        }
        val nameField = EditText(this).apply {
            setHint(R.string.link_name_hint)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
            filters = arrayOf(InputFilter.LengthFilter(40))
        }
        val fields = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(codeField)
            addView(nameField)
        }
        AlertDialog.Builder(this)
            .setTitle(R.string.link_title)
            .setMessage(getString(R.string.link_message, parentSpaceHost()))
            .setView(wrap(fields))
            .setPositiveButton(R.string.link_confirm) { _, _ ->
                val code = codeField.text.toString().trim()
                val name = nameField.text.toString().trim().ifEmpty { getString(R.string.link_default_name) }
                val context = applicationContext
                Thread({
                    val result = runCatching { RemoteSync.pair(context, code, name) }
                    runOnUiThread {
                        result.onSuccess {
                            toast(getString(R.string.link_ok))
                            requests = emptyList()
                            knownStatuses.clear()
                            lastSyncAt = 0L
                            maybeSync()
                        }
                        result.onFailure { toast(getString(R.string.link_failed, errorText(it))) }
                        render()
                    }
                }, "guardian-pair").start()
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    private fun confirmUnlink() {
        AlertDialog.Builder(this)
            .setTitle(R.string.unlink_button)
            .setMessage(R.string.unlink_message)
            .setPositiveButton(R.string.unlink_confirm) { _, _ ->
                val context = applicationContext
                Thread({
                    val result = runCatching { RemoteSync.unpair(context) }
                    runOnUiThread {
                        result.onSuccess {
                            requests = emptyList()
                            knownStatuses.clear()
                            toast(getString(R.string.unlink_ok))
                        }
                        result.onFailure { toast(getString(R.string.unlink_failed, errorText(it))) }
                        render()
                    }
                }, "guardian-unpair").start()
            }
            .setNegativeButton(R.string.cancel, null)
            .show()
    }

    private fun errorText(error: Throwable): String = when (error) {
        is RemoteException -> error.message ?: ""
        is IOException -> getString(R.string.no_connection)
        else -> error.message ?: error.javaClass.simpleName
    }

    /** Numéro de version affiché en bas de l'écran (utile pour vérifier ce qui est installé). */
    @Suppress("DEPRECATION")
    private fun appVersion(): String =
        try {
            packageManager.getPackageInfo(packageName, 0).versionName ?: ""
        } catch (e: Exception) {
            ""
        }

    private fun parentSpaceHost(): String = Uri.parse(RemoteApi.BASE_URL).host ?: RemoteApi.BASE_URL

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

    // --- Mots à bloquer ---------------------------------------------------------

    /**
     * Liste des mots choisis par le parent : ajouter un mot, toucher un mot pour le retirer.
     * Les mots ajoutés depuis l'espace parent web s'affichent à part et se retirent là-bas.
     */
    private fun showWords() {
        val density = resources.displayMetrics.density
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        lateinit var dialog: AlertDialog

        fun line(text: String, color: Int) = TextView(this).apply {
            this.text = text
            textSize = 16f
            setTextColor(getColor(color))
            val pad = (10 * density).toInt()
            setPadding(0, pad, 0, pad)
        }

        list.addView(line(getString(R.string.words_intro), R.color.ink_2).apply { textSize = 14f })
        val local = CustomWords.local(this)
        if (local.isEmpty()) list.addView(line(getString(R.string.words_none), R.color.ink_2))
        for (word in local) {
            list.addView(
                line(getString(R.string.words_item, word), R.color.ink).apply {
                    setOnClickListener {
                        dialog.dismiss()
                        confirmRemoveWord(word)
                    }
                },
            )
        }
        val remote = CustomWords.remote(this)
        if (remote.isNotEmpty()) {
            list.addView(line(getString(R.string.words_remote, remote.joinToString(", ")), R.color.ink_2).apply { textSize = 14f })
        }
        val field = EditText(this).apply {
            setHint(R.string.words_hint)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            isSingleLine = true
            filters = arrayOf(InputFilter.LengthFilter(CustomWords.MAX_LENGTH))
        }
        list.addView(field)

        dialog = AlertDialog.Builder(this)
            .setTitle(R.string.words_title)
            .setView(android.widget.ScrollView(this).apply { addView(wrap(list)) })
            .setPositiveButton(R.string.words_add) { _, _ ->
                val word = field.text.toString()
                val message = when (CustomWords.add(this, word)) {
                    CustomWords.AddResult.ADDED -> getString(R.string.words_added, CustomWords.clean(word))
                    CustomWords.AddResult.ALREADY -> getString(R.string.words_already)
                    CustomWords.AddResult.FULL -> getString(R.string.words_full, CustomWords.MAX_WORDS)
                    CustomWords.AddResult.INVALID -> getString(R.string.words_invalid)
                }
                toast(message)
                showWords()
            }
            .setNegativeButton(R.string.close, null)
            .show()
    }

    private fun confirmRemoveWord(word: String) {
        AlertDialog.Builder(this)
            .setMessage(getString(R.string.words_remove_confirm, word))
            .setPositiveButton(R.string.words_remove) { _, _ ->
                CustomWords.remove(this, word)
                showWords()
            }
            .setNegativeButton(R.string.cancel) { _, _ -> showWords() }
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
        val running = GuardianVpnService.isProtecting(this)
        val paused = !running && ProtectionState.isPaused(this)
        val headerState = if (running) 1 else if (paused) 2 else 0
        if (shownState != headerState) {
            // En-tête : grand rond vert (protégé) ou rouge (non protégé).
            shownState = headerState
            status.setText(if (running) R.string.status_on else R.string.status_off)
            statusDetail.setText(
                when {
                    running -> R.string.status_on_detail
                    paused -> R.string.status_paused_detail
                    else -> R.string.status_off_detail
                },
            )
            statusIcon.setImageResource(if (running) R.drawable.ic_check else R.drawable.ic_alert)
            statusIcon.setBackgroundResource(if (running) R.drawable.bg_status_on else R.drawable.bg_status_off)
            toggle.setText(if (running) R.string.action_stop else R.string.action_start)
            toggle.setBackgroundResource(if (running) R.drawable.bg_btn_on_dark else R.drawable.bg_btn_green)
        }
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
        screenStatus.setTextColor(getColor(if (screenOn) R.color.green else R.color.red))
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

        val paired = remote.isPaired
        askPanel.visibility = if (paired) View.VISIBLE else View.GONE
        if (paired) askStatus.text = askStatusText()
        linkStatus.text = if (paired) {
            getString(R.string.link_done, remote.deviceName ?: getString(R.string.link_default_name))
        } else {
            getString(R.string.link_none, parentSpaceHost())
        }
        linkButton.setText(if (paired) R.string.unlink_button else R.string.link_button)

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
            alwaysOnStatus.text = alwaysOnText(GuardianVpnService.isRunning)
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
