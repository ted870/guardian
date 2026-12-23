package cm.guardian.app.gestures

import cm.guardian.app.Language
import android.app.Activity
import android.app.AlertDialog
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.SystemClock
import android.provider.MediaStore
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.GridLayout
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import cm.guardian.app.R
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Collecte des gestes pour l'IA comportementale (détection d'âge).
 * Réservée au mode Parent et à une séance avec formulaire de consentement signé.
 * Seuls les touchers sur cet écran d'exercice sont enregistrés.
 */
class GestureCollectionActivity : Activity() {

    companion object {
        private const val EXERCISES = 20
        private val AGE_BANDS = listOf("6-9", "10-12", "13-15", "16-17", "18-29", "30-44", "45+")
        private val HANDS = listOf("right", "left", "both")
    }

    private enum class Phase { SETUP, CODE, SWIPE, DONE }

    private var phase = Phase.SETUP
    private var recording: GestureRecording? = null
    private var participant: Participant? = null
    private var sessionStart = 0L
    private var codes: List<String> = emptyList()
    private var exercise = 0
    private val entered = StringBuilder()

    private lateinit var dots: TextView
    private lateinit var feedback: TextView

    override fun attachBaseContext(newBase: Context) {
        // Langue choisie dans l'appli (français ou anglais).
        super.attachBaseContext(Language.wrap(newBase))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        showSetup()
    }

    // --- Préparation -----------------------------------------------------

    private fun showSetup() {
        phase = Phase.SETUP
        val roleGroup = RadioGroup(this).apply { orientation = RadioGroup.HORIZONTAL }
        val parentButton = RadioButton(this).apply { id = View.generateViewId(); setText(R.string.gestures_role_parent) }
        val childButton = RadioButton(this).apply { id = View.generateViewId(); setText(R.string.gestures_role_child) }
        roleGroup.addView(parentButton)
        roleGroup.addView(childButton)
        val number = EditText(this).apply {
            setHint(R.string.gestures_number_hint)
            inputType = InputType.TYPE_CLASS_NUMBER
        }
        val age = Spinner(this).apply {
            adapter = ArrayAdapter(
                this@GestureCollectionActivity,
                android.R.layout.simple_spinner_dropdown_item,
                resources.getStringArray(R.array.gestures_age_bands),
            )
        }
        val hand = Spinner(this).apply {
            adapter = ArrayAdapter(
                this@GestureCollectionActivity,
                android.R.layout.simple_spinner_dropdown_item,
                resources.getStringArray(R.array.gestures_hands),
            )
        }
        val consent = CheckBox(this).apply { setText(R.string.gestures_consent) }
        val start = Button(this).apply { setText(R.string.gestures_start) }

        start.setOnClickListener {
            val role = when (roleGroup.checkedRadioButtonId) {
                parentButton.id -> Participant.Role.PARENT
                childButton.id -> Participant.Role.CHILD
                else -> null
            }
            val id = role?.let { Participant.idFor(it, number.text.toString().toIntOrNull() ?: 0) }
            if (role == null || id == null || !consent.isChecked) {
                Toast.makeText(this, R.string.gestures_invalid, Toast.LENGTH_LONG).show()
                return@setOnClickListener
            }
            startSession(Participant(id, role, AGE_BANDS[age.selectedItemPosition], HANDS[hand.selectedItemPosition]))
        }

        val column = column(
            title(R.string.gestures_title),
            paragraph(R.string.gestures_intro),
            roleGroup,
            number,
            label(R.string.gestures_age_label),
            age,
            label(R.string.gestures_hand_label),
            hand,
            consent,
            start,
        )
        setContentView(ScrollView(this).apply { addView(column) })
    }

    private fun startSession(who: Participant) {
        val metrics = resources.displayMetrics
        val device = DeviceInfo(
            model = Build.MANUFACTURER + " " + Build.MODEL,
            androidVersion = Build.VERSION.SDK_INT,
            screenWidthPx = metrics.widthPixels,
            screenHeightPx = metrics.heightPixels,
            density = metrics.density,
            appVersion = appVersion(),
        )
        val sessionId = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.ROOT).format(Date())
        participant = who
        recording = GestureRecording(who, device, sessionId)
        codes = ExerciseCodes.generate(EXERCISES)
        exercise = 0
        sessionStart = SystemClock.uptimeMillis()
        showCodeTask()
    }

    // --- Exercices -------------------------------------------------------

    private fun showCodeTask() {
        phase = Phase.CODE
        entered.clear()
        val code = codes[exercise]
        dots = TextView(this).apply {
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 30f)
            gravity = Gravity.CENTER
        }
        feedback = TextView(this).apply {
            setTextColor(0xFFB3261E.toInt())
            gravity = Gravity.CENTER
        }
        val codeText = TextView(this).apply {
            text = code.toCharArray().joinToString("  ")
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 34f)
            typeface = Typeface.DEFAULT_BOLD
            gravity = Gravity.CENTER
        }
        val keypad = GridLayout(this).apply {
            columnCount = 3
            for (key in listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "")) {
                addView(keyButton(key))
            }
        }
        setContentView(
            column(
                progress(),
                label(R.string.gestures_type_code),
                codeText,
                dots,
                feedback,
                keypad,
            ),
        )
        renderDots(code.length)
    }

    private fun keyButton(key: String): View {
        val size = dp(84)
        val params = GridLayout.LayoutParams().apply {
            width = size
            height = dp(72)
            setMargins(dp(6), dp(6), dp(6), dp(6))
        }
        if (key.isEmpty()) return View(this).apply { layoutParams = params }
        return Button(this).apply {
            text = key
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 26f)
            layoutParams = params
            setOnClickListener { onKey(key) }
        }
    }

    private fun onKey(key: String) {
        val code = codes[exercise]
        event("code", "key", key)
        if (key == "⌫") {
            if (entered.isNotEmpty()) entered.setLength(entered.length - 1)
        } else if (entered.length < code.length) {
            entered.append(key)
        }
        feedback.text = ""
        renderDots(code.length)
        if (entered.length == code.length) {
            if (entered.toString() == code) {
                event("code", "code_ok", code.length.toString())
                showSwipeTask()
            } else {
                event("code", "code_error", code.length.toString())
                entered.clear()
                feedback.setText(R.string.gestures_wrong)
                renderDots(code.length)
            }
        }
    }

    private fun renderDots(length: Int) {
        dots.text = (0 until length).joinToString(" ") { if (it < entered.length) "●" else "○" }
    }

    private fun showSwipeTask() {
        phase = Phase.SWIPE
        val slider = SeekBar(this).apply {
            max = 100
            minimumHeight = dp(64)
            setPadding(dp(24), dp(24), dp(24), dp(24))
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(bar: SeekBar, value: Int, fromUser: Boolean) {
                    if (fromUser && value >= 100 && phase == Phase.SWIPE) {
                        event("swipe", "swipe_done", "")
                        nextExercise()
                    }
                }

                override fun onStartTrackingTouch(bar: SeekBar) = Unit

                override fun onStopTrackingTouch(bar: SeekBar) {
                    if (phase == Phase.SWIPE && bar.progress < 100) bar.progress = 0
                }
            })
        }
        setContentView(column(progress(), label(R.string.gestures_swipe), slider))
    }

    private fun nextExercise() {
        exercise++
        if (exercise >= codes.size) finishSession() else showCodeTask()
    }

    // --- Fin de séance ---------------------------------------------------

    private fun finishSession() {
        phase = Phase.DONE
        val rec = recording ?: return
        val who = participant ?: return
        val fileName = "${who.id}_${rec.sessionId}.csv"
        val saved = save(fileName, rec.toCsv())
        val location = if (saved != null) "Download/GUARDIAN-gestes/$fileName" else getString(R.string.gestures_save_error)

        val share = Button(this).apply {
            setText(R.string.gestures_share)
            isEnabled = saved != null && saved.scheme == "content"
            setOnClickListener { saved?.let { share(it) } }
        }
        val finish = Button(this).apply {
            setText(R.string.gestures_finish)
            setOnClickListener { finish() }
        }
        setContentView(
            column(
                title(R.string.gestures_done_title),
                TextView(this).apply {
                    text = getString(R.string.gestures_done_message, rec.touchCount, who.id, location)
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
                },
                share,
                finish,
            ),
        )
    }

    /** Enregistre le fichier dans Download/GUARDIAN-gestes (Android 10+), sinon dans le dossier de l'appli. */
    private fun save(fileName: String, content: String): Uri? = try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, fileName)
                put(MediaStore.MediaColumns.MIME_TYPE, "text/csv")
                put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/GUARDIAN-gestes")
            }
            val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
            uri?.also { target ->
                contentResolver.openOutputStream(target)?.use { it.write(content.toByteArray(Charsets.UTF_8)) }
            }
        } else {
            val dir = File(getExternalFilesDir(null), "GUARDIAN-gestes").apply { mkdirs() }
            val file = File(dir, fileName)
            file.writeText(content, Charsets.UTF_8)
            Uri.fromFile(file)
        }
    } catch (e: Exception) {
        null
    }

    private fun share(uri: Uri) {
        val send = Intent(Intent.ACTION_SEND).apply {
            type = "text/csv"
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        startActivity(Intent.createChooser(send, getString(R.string.gestures_share)))
    }

    @Deprecated("Retour système : on confirme avant de perdre une séance en cours.")
    override fun onBackPressed() {
        if (phase == Phase.CODE || phase == Phase.SWIPE) {
            AlertDialog.Builder(this)
                .setTitle(R.string.gestures_abandon_title)
                .setMessage(R.string.gestures_abandon_message)
                .setPositiveButton(R.string.gestures_abandon) { _, _ -> finish() }
                .setNegativeButton(R.string.gestures_continue, null)
                .show()
        } else {
            @Suppress("DEPRECATION")
            super.onBackPressed()
        }
    }

    // --- Enregistrement des touchers --------------------------------------

    /** Tous les touchers passent ici avant d'atteindre les boutons : on les note pendant les exercices. */
    override fun dispatchTouchEvent(ev: MotionEvent): Boolean {
        if (phase == Phase.CODE || phase == Phase.SWIPE) record(ev)
        return super.dispatchTouchEvent(ev)
    }

    /**
     * Un geste (du doigt posé au doigt levé) appartient à l'exercice où il a commencé.
     * Sans cela, la fin d'un glissement, encore en cours quand l'exercice suivant s'affiche,
     * serait comptée dans l'exercice de code suivant.
     */
    private var gestureTask = 0
    private var gestureType = "code"

    private fun record(ev: MotionEvent) {
        val rec = recording ?: return
        if (ev.actionMasked == MotionEvent.ACTION_DOWN) {
            gestureTask = exercise
            gestureType = if (phase == Phase.CODE) "code" else "swipe"
        }
        val task = gestureTask
        val taskType = gestureType
        val name = when (ev.actionMasked) {
            MotionEvent.ACTION_DOWN -> "down"
            MotionEvent.ACTION_UP -> "up"
            MotionEvent.ACTION_MOVE -> "move"
            MotionEvent.ACTION_POINTER_DOWN -> "pointer_down"
            MotionEvent.ACTION_POINTER_UP -> "pointer_up"
            MotionEvent.ACTION_CANCEL -> "cancel"
            else -> return
        }
        if (ev.actionMasked == MotionEvent.ACTION_MOVE) {
            // Points intermédiaires regroupés par Android : utiles pour la vitesse des gestes.
            for (h in 0 until ev.historySize) {
                for (p in 0 until ev.pointerCount) {
                    rec.addTouch(
                        TouchSample(
                            timeMs = ev.getHistoricalEventTime(h) - sessionStart,
                            task = task,
                            taskType = taskType,
                            event = "move",
                            pointerId = ev.getPointerId(p),
                            xPx = ev.getHistoricalX(p, h),
                            yPx = ev.getHistoricalY(p, h),
                            pressure = ev.getHistoricalPressure(p, h),
                            size = ev.getHistoricalSize(p, h),
                            touchMajorPx = ev.getHistoricalTouchMajor(p, h),
                            touchMinorPx = ev.getHistoricalTouchMinor(p, h),
                            toolType = ev.getToolType(p),
                        ),
                    )
                }
            }
            for (p in 0 until ev.pointerCount) rec.addTouch(sample(ev, p, task, taskType, name))
        } else {
            rec.addTouch(sample(ev, ev.actionIndex, task, taskType, name))
        }
    }

    private fun sample(ev: MotionEvent, p: Int, task: Int, taskType: String, name: String) = TouchSample(
        timeMs = ev.eventTime - sessionStart,
        task = task,
        taskType = taskType,
        event = name,
        pointerId = ev.getPointerId(p),
        xPx = ev.getX(p),
        yPx = ev.getY(p),
        pressure = ev.getPressure(p),
        size = ev.getSize(p),
        touchMajorPx = ev.getTouchMajor(p),
        touchMinorPx = ev.getTouchMinor(p),
        toolType = ev.getToolType(p),
    )

    private fun event(taskType: String, name: String, detail: String) {
        recording?.addEvent(TaskEvent(SystemClock.uptimeMillis() - sessionStart, exercise, taskType, name, detail))
    }

    // --- Mise en page ----------------------------------------------------

    private fun column(vararg views: View) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        gravity = Gravity.CENTER_HORIZONTAL
        setPadding(dp(24), dp(24), dp(24), dp(24))
        for (view in views) {
            addView(
                view,
                LinearLayout.LayoutParams(
                    if (view is GridLayout) LinearLayout.LayoutParams.WRAP_CONTENT else LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                ).apply { topMargin = dp(10) },
            )
        }
    }

    private fun progress() = TextView(this).apply {
        text = getString(R.string.gestures_progress, exercise + 1, codes.size)
        gravity = Gravity.CENTER
    }

    private fun title(text: Int) = TextView(this).apply {
        setText(text)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
        typeface = Typeface.DEFAULT_BOLD
    }

    private fun paragraph(text: Int) = TextView(this).apply {
        setText(text)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
    }

    private fun label(text: Int) = TextView(this).apply {
        setText(text)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.CENTER
    }

    private fun appVersion(): String = try {
        @Suppress("DEPRECATION")
        packageManager.getPackageInfo(packageName, 0).versionName ?: "?"
    } catch (e: Exception) {
        "?"
    }

    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
}
