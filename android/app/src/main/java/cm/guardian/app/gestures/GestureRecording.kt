package cm.guardian.app.gestures

import java.util.Locale
import kotlin.random.Random

/** Qui fait la séance. Aucun nom : seulement un identifiant (P01, E07…). */
data class Participant(
    val id: String,
    val role: Role,
    val ageBand: String,
    val hand: String,
) {
    enum class Role(val prefix: Char) { PARENT('P'), CHILD('E') }

    companion object {
        /** Identifiant au format P01–P99 (parent) ou E01–E99 (enfant). */
        fun idFor(role: Role, number: Int): String? =
            if (number in 1..99) String.format(Locale.ROOT, "%c%02d", role.prefix, number) else null
    }
}

/** Caractéristiques du téléphone utiles au modèle (taille d'écran, densité). */
data class DeviceInfo(
    val model: String,
    val androidVersion: Int,
    val screenWidthPx: Int,
    val screenHeightPx: Int,
    val density: Float,
    val appVersion: String,
)

/** Un point de toucher, tel que donné par Android. */
data class TouchSample(
    val timeMs: Long,
    val task: Int,
    val taskType: String,
    val event: String,
    val pointerId: Int,
    val xPx: Float,
    val yPx: Float,
    val pressure: Float,
    val size: Float,
    val touchMajorPx: Float,
    val touchMinorPx: Float,
    val toolType: Int,
)

/** Événement de la tâche : touche appuyée, code juste ou faux, glissement terminé. */
data class TaskEvent(val timeMs: Long, val task: Int, val taskType: String, val event: String, val detail: String)

/**
 * Enregistrement d'une séance de collecte. Ne garde que des positions, des durées et
 * des pressions sur l'écran d'exercice de GUARDIAN : jamais ce qui est tapé ailleurs.
 */
class GestureRecording(
    private val participant: Participant,
    private val device: DeviceInfo,
    val sessionId: String,
) {
    private val touches = ArrayList<TouchSample>()
    private val events = ArrayList<TaskEvent>()

    val touchCount: Int get() = touches.size

    fun addTouch(sample: TouchSample) {
        touches += sample
    }

    fun addEvent(event: TaskEvent) {
        events += event
    }

    /**
     * Fichier CSV pour l'entraînement : une ligne par point de toucher ou par événement
     * de tâche, triées par temps. Les métadonnées sont répétées sur chaque ligne pour
     * qu'un seul fichier suffise.
     */
    fun toCsv(): String {
        val out = StringBuilder()
        out.append(HEADER.joinToString(",")).append('\n')
        val rows = touches.map { it.timeMs to touchRow(it) } + events.map { it.timeMs to eventRow(it) }
        for ((_, row) in rows.sortedBy { it.first }) {
            out.append(row.joinToString(",")).append('\n')
        }
        return out.toString()
    }

    private fun common(timeMs: Long, task: Int, taskType: String, event: String) = listOf(
        sessionId,
        participant.id,
        participant.role.name.lowercase(),
        participant.ageBand,
        participant.hand,
        clean(device.model),
        device.androidVersion.toString(),
        device.screenWidthPx.toString(),
        device.screenHeightPx.toString(),
        format(device.density),
        device.appVersion,
        timeMs.toString(),
        task.toString(),
        taskType,
        event,
    )

    private fun touchRow(s: TouchSample) = common(s.timeMs, s.task, s.taskType, s.event) + listOf(
        s.pointerId.toString(),
        format(s.xPx),
        format(s.yPx),
        format(s.xPx / device.screenWidthPx),
        format(s.yPx / device.screenHeightPx),
        format(s.pressure),
        format(s.size),
        format(s.touchMajorPx),
        format(s.touchMinorPx),
        s.toolType.toString(),
        "",
    )

    private fun eventRow(e: TaskEvent) = common(e.timeMs, e.task, e.taskType, e.event) +
        List(10) { "" } + clean(e.detail)

    companion object {
        val HEADER = listOf(
            "session", "participant", "role", "age_band", "hand", "device_model", "android",
            "screen_w_px", "screen_h_px", "density", "app_version", "t_ms", "task", "task_type", "event",
            "pointer", "x_px", "y_px", "x_norm", "y_norm", "pressure", "size", "touch_major_px",
            "touch_minor_px", "tool_type", "detail",
        )

        private fun format(value: Float) = String.format(Locale.ROOT, "%.4f", value)

        /** Retire ce qui casserait le CSV (virgules, guillemets, retours à la ligne). */
        private fun clean(text: String) = text.replace(Regex("[,\"\\r\\n]"), " ").trim()
    }
}

/** Codes d'exercice : chiffres au hasard, jamais le vrai code parent. */
object ExerciseCodes {
    fun generate(count: Int, random: Random = Random.Default): List<String> =
        List(count) { index ->
            val length = if (index % 2 == 0) 4 else 6
            buildString { repeat(length) { append(random.nextInt(10)) } }
        }
}
