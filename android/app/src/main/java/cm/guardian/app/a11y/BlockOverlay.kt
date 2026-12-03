package cm.guardian.app.a11y

import android.content.Context
import android.graphics.PixelFormat
import android.util.TypedValue
import android.view.Gravity
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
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
        val title = TextView(context).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_content_title else R.string.block_setting_title)
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 24f)
            gravity = Gravity.CENTER
        }
        val message = TextView(context).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_content_message else R.string.block_setting_message)
            setTextColor(0xFFE5E7EB.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            gravity = Gravity.CENTER
            setPadding(0, dp(16), 0, dp(24))
        }
        val leave = Button(context).apply {
            setText(if (reason == BlockReason.CONTENT) R.string.block_back else R.string.block_leave)
            setOnClickListener { onLeave(reason) }
        }
        val root = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(0xF2111827.toInt())
            setPadding(dp(32), dp(32), dp(32), dp(32))
            addView(title)
            addView(message)
            addView(leave)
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
