package cm.guardian.app.a11y

import android.content.Context
import android.graphics.PixelFormat
import android.graphics.Typeface
import android.util.TypedValue
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import cm.guardian.app.Language
import cm.guardian.app.R

/** Pourquoi l'écran est masqué. */
enum class BlockReason { CONTENT, PROTECTED_SETTING }

/**
 * Écran plein qui recouvre l'appli en cours. Il est posé par le service
 * d'accessibilité (fenêtre d'accessibilité : aucune autorisation de superposition
 * n'est nécessaire).
 */
class BlockOverlay(private val context: Context, private val onLeave: (BlockReason) -> Unit) {

    private val windowManager = context.getSystemService(WindowManager::class.java)
    private var view: LinearLayout? = null
    private var shownReason: BlockReason? = null

    val isShown: Boolean get() = view != null

    fun show(reason: BlockReason) {
        if (shownReason == reason) return
        hide()
        // Textes dans la langue choisie dans GUARDIAN (français ou anglais).
        val ui = Language.wrap(context)
        val shield = ImageView(ui).apply {
            setImageResource(R.drawable.ic_shield_logo)
            contentDescription = null
        }
        val title = TextView(ui).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_content_title else R.string.block_setting_title)
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 26f)
            typeface = Typeface.create("sans-serif-medium", Typeface.BOLD)
            gravity = Gravity.CENTER
            setPadding(0, dp(24), 0, 0)
        }
        val message = TextView(ui).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_content_message else R.string.block_setting_message)
            setTextColor(context.getColor(R.color.on_dark_2))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            setLineSpacing(0f, 1.25f)
            gravity = Gravity.CENTER
            setPadding(0, dp(12), 0, dp(32))
        }
        val leave = Button(ui).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_back else R.string.block_leave)
            setOnClickListener { onLeave(reason) }
            setBackgroundResource(R.drawable.bg_btn_green)
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            isAllCaps = false
            stateListAnimator = null
            minHeight = dp(56)
            setPadding(dp(28), 0, dp(28), 0)
        }
        val root = LinearLayout(ui).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(0xF714213D.toInt())
            setPadding(dp(36), dp(36), dp(36), dp(36))
            addView(shield, LinearLayout.LayoutParams(dp(88), dp(88)))
            addView(title, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
            addView(message, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
            addView(leave, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT)
        }
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT,
        )
        windowManager.addView(root, params)
        view = root
        shownReason = reason
    }

    fun hide() {
        view?.let { runCatching { windowManager.removeView(it) } }
        view = null
        shownReason = null
    }

    private fun dp(value: Int) = (value * context.resources.displayMetrics.density).toInt()
}
