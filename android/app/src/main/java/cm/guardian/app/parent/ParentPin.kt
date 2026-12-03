package cm.guardian.app.parent

import android.content.Context
import android.util.Base64
import java.security.SecureRandom

/** Résultat d'une saisie du code parent. */
sealed interface PinCheck {
    data object Correct : PinCheck
    data class Wrong(val attemptsLeft: Int) : PinCheck
    data class Locked(val secondsLeft: Long) : PinCheck
}

/**
 * Code parent, gardé sur le téléphone sous forme d'empreinte. Après
 * [MAX_ATTEMPTS] erreurs, la saisie est bloquée [LOCK_SECONDS] secondes.
 */
class ParentPin(context: Context) {

    companion object {
        const val MAX_ATTEMPTS = 5
        const val LOCK_SECONDS = 60L
        private const val PREFS = "parent_pin"
        private const val KEY_SALT = "salt"
        private const val KEY_HASH = "hash"
        private const val KEY_FAILURES = "failures"
        private const val KEY_LOCKED_UNTIL = "locked_until"
    }

    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    val isSet: Boolean get() = prefs.contains(KEY_HASH)

    fun set(pin: String) {
        require(PinHash.isValid(pin)) { "Code parent invalide" }
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        prefs.edit()
            .putString(KEY_SALT, encode(salt))
            .putString(KEY_HASH, encode(PinHash.hash(pin, salt)))
            .remove(KEY_FAILURES)
            .remove(KEY_LOCKED_UNTIL)
            .apply()
    }

    fun check(pin: String, now: Long = System.currentTimeMillis()): PinCheck {
        val lockedUntil = prefs.getLong(KEY_LOCKED_UNTIL, 0)
        if (now < lockedUntil) return PinCheck.Locked((lockedUntil - now + 999) / 1000)
        val salt = prefs.getString(KEY_SALT, null)?.let(::decode)
        val expected = prefs.getString(KEY_HASH, null)?.let(::decode)
        if (salt == null || expected == null) return PinCheck.Wrong(MAX_ATTEMPTS)

        if (PinHash.isValid(pin) && PinHash.matches(pin, salt, expected)) {
            prefs.edit().remove(KEY_FAILURES).remove(KEY_LOCKED_UNTIL).apply()
            return PinCheck.Correct
        }
        val failures = prefs.getInt(KEY_FAILURES, 0) + 1
        if (failures >= MAX_ATTEMPTS) {
            prefs.edit()
                .putInt(KEY_FAILURES, 0)
                .putLong(KEY_LOCKED_UNTIL, now + LOCK_SECONDS * 1000)
                .apply()
            return PinCheck.Locked(LOCK_SECONDS)
        }
        prefs.edit().putInt(KEY_FAILURES, failures).apply()
        return PinCheck.Wrong(MAX_ATTEMPTS - failures)
    }

    private fun encode(bytes: ByteArray) = Base64.encodeToString(bytes, Base64.NO_WRAP)

    private fun decode(text: String) = Base64.decode(text, Base64.NO_WRAP)
}
