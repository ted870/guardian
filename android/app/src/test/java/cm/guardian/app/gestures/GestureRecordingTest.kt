package cm.guardian.app.gestures

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.random.Random

class GestureRecordingTest {

    private val device = DeviceInfo("samsung SM-A165F, test", 34, 1080, 2340, 2.625f, "0.4.0")
    private val parent = Participant("P07", Participant.Role.PARENT, "30-44", "right")

    @Test
    fun `identifiants P01 à P99 et E01 à E99, jamais de nom`() {
        assertEquals("P01", Participant.idFor(Participant.Role.PARENT, 1))
        assertEquals("E30", Participant.idFor(Participant.Role.CHILD, 30))
        assertNull(Participant.idFor(Participant.Role.CHILD, 0))
        assertNull(Participant.idFor(Participant.Role.CHILD, 100))
    }

    @Test
    fun `les codes d'exercice alternent 4 et 6 chiffres`() {
        val codes = ExerciseCodes.generate(20, Random(42))
        assertEquals(20, codes.size)
        codes.forEachIndexed { i, code ->
            assertEquals(if (i % 2 == 0) 4 else 6, code.length)
            assertTrue(code.all { it in '0'..'9' })
        }
    }

    @Test
    fun `le CSV a un en-tête fixe et une ligne par point, triée par temps`() {
        val rec = GestureRecording(parent, device, "20270415-101500")
        rec.addTouch(TouchSample(120, 0, "code", "up", 0, 540f, 1800f, 0.3f, 0.05f, 40f, 35f, 1))
        rec.addTouch(TouchSample(40, 0, "code", "down", 0, 540f, 1800f, 0.5f, 0.06f, 42f, 36f, 1))
        rec.addEvent(TaskEvent(130, 0, "code", "key", "7"))

        val lines = rec.toCsv().trimEnd().split('\n')
        assertEquals(GestureRecording.HEADER.joinToString(","), lines[0])
        assertEquals(4, lines.size)
        val columns = GestureRecording.HEADER.size
        lines.drop(1).forEach { assertEquals(it, columns, it.split(',').size) }

        val first = lines[1].split(',')
        assertEquals("down", first[GestureRecording.HEADER.indexOf("event")])
        assertEquals("40", first[GestureRecording.HEADER.indexOf("t_ms")])
        assertEquals("P07", first[GestureRecording.HEADER.indexOf("participant")])
        assertEquals("parent", first[GestureRecording.HEADER.indexOf("role")])
        assertEquals("0.5000", first[GestureRecording.HEADER.indexOf("x_norm")])
        // La virgule du modèle de téléphone ne casse pas le CSV.
        assertEquals("samsung SM-A165F  test", first[GestureRecording.HEADER.indexOf("device_model")])

        val key = lines[3].split(',')
        assertEquals("key", key[GestureRecording.HEADER.indexOf("event")])
        assertEquals("7", key[GestureRecording.HEADER.indexOf("detail")])
        assertEquals(2, rec.touchCount)
    }
}
