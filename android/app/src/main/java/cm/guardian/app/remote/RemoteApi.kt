package cm.guardian.app.remote

import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** Erreur renvoyée par le serveur, avec un message en français à montrer tel quel. */
class RemoteException(val status: Int, message: String) : IOException(message)

/**
 * Appels au serveur d'approbation à distance. À utiliser hors du fil principal.
 * Seuls passent : le code de liaison, les demandes de l'enfant et l'état de la
 * protection. Jamais le contenu vu à l'écran.
 */
object RemoteApi {
    /** Serveur GUARDIAN (Cloudflare Workers). */
    const val BASE_URL = "https://guardian.mesdos.workers.dev"

    private const val TIMEOUT_MS = 10_000

    fun post(path: String, token: String?, body: JSONObject): JSONObject = call("POST", path, token, body)

    fun delete(path: String, token: String?): JSONObject = call("DELETE", path, token, null)

    private fun call(method: String, path: String, token: String?, body: JSONObject?): JSONObject {
        val connection = URL(BASE_URL + path).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = TIMEOUT_MS
            connection.readTimeout = TIMEOUT_MS
            connection.setRequestProperty("Content-Type", "application/json")
            connection.setRequestProperty("Accept", "application/json")
            if (token != null) connection.setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                connection.doOutput = true
                connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            val json = try {
                if (text.isBlank()) JSONObject() else JSONObject(text)
            } catch (e: org.json.JSONException) {
                JSONObject()
            }
            if (status !in 200..299) {
                throw RemoteException(status, json.optString("message", "Le serveur ne répond pas ($status)."))
            }
            return json
        } finally {
            connection.disconnect()
        }
    }
}
