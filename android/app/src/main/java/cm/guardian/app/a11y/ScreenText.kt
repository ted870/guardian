package cm.guardian.app.a11y

import android.os.Build
import android.view.accessibility.AccessibilityNodeInfo

/** Lit le texte visible d'une fenêtre, avec des limites pour rester rapide sur un petit téléphone. */
object ScreenText {
    private const val MAX_NODES = 800
    private const val MAX_CHARS = 8000

    /** Texte et descriptions de [root] et de ses descendants ; [root] est libéré. */
    fun collect(root: AccessibilityNodeInfo): String {
        val text = StringBuilder()
        val stack = ArrayDeque<AccessibilityNodeInfo>()
        stack.addLast(root)
        var visited = 0
        while (stack.isNotEmpty()) {
            val node = stack.removeLast()
            if (visited < MAX_NODES && text.length < MAX_CHARS) {
                visited++
                if (node.isVisibleToUser) {
                    node.text?.let { text.append(it).append('\n') }
                    node.contentDescription?.let { text.append(it).append('\n') }
                }
                for (i in node.childCount - 1 downTo 0) {
                    node.getChild(i)?.let { stack.addLast(it) }
                }
            }
            release(node)
        }
        return if (text.length > MAX_CHARS) text.substring(0, MAX_CHARS) else text.toString()
    }

    private fun release(node: AccessibilityNodeInfo) {
        // Inutile et sans effet à partir d'Android 13.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            @Suppress("DEPRECATION")
            node.recycle()
        }
    }
}
