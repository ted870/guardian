package cm.guardian.app.vpn

import android.app.PendingIntent
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import android.system.ErrnoException
import android.system.Os
import android.system.OsConstants
import android.system.StructPollfd
import android.util.Log
import cm.guardian.app.MainActivity
import cm.guardian.app.R
import cm.guardian.app.dns.Decision
import cm.guardian.app.dns.Dns
import cm.guardian.app.dns.DnsQuestion
import cm.guardian.app.dns.FilterPolicy
import cm.guardian.app.dns.SiteAllowList
import cm.guardian.app.net.Ipv4
import cm.guardian.app.net.UdpPacket
import cm.guardian.app.parent.ProtectionEvents
import cm.guardian.app.parent.ProtectionState
import cm.guardian.app.remote.RemoteStore
import cm.guardian.app.remote.RemoteSync
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.IOException
import java.net.DatagramPacket
import java.net.DatagramSocket
import java.net.InetAddress
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException
import java.util.concurrent.ScheduledExecutorService
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger

/**
 * Couche 1 : un VPN local qui ne transporte que le DNS.
 *
 * Android envoie toutes les requêtes DNS à l'adresse [DNS_ADDRESS], qui n'existe que dans
 * le tunnel. Le service applique [FilterPolicy], puis interroge Cloudflare for Families
 * (sites pour adultes et logiciels malveillants bloqués). Le reste du trafic ne passe
 * pas par le tunnel : aucune page, image ou message n'est lu ni envoyé ailleurs.
 */
class GuardianVpnService : VpnService() {

    companion object {
        const val ACTION_START = "cm.guardian.app.action.START"
        const val ACTION_STOP = "cm.guardian.app.action.STOP"

        private const val TAG = "GuardianVpn"
        private const val TUNNEL_ADDRESS = "10.111.222.1"
        private const val DNS_ADDRESS = "10.111.222.2"
        private const val DNS_PORT = 53
        private const val UPSTREAM_TIMEOUT_MS = 3000
        private const val REWRITE_TTL_SECONDS = 300

        /** Cloudflare for Families : bloque les sites pour adultes et les logiciels malveillants. */
        private val UPSTREAM_SERVERS = listOf("1.1.1.3", "1.0.0.3")

        /** DNS Cloudflare sans filtrage, utilisé seulement pour les sites débloqués par le parent. */
        private val UNFILTERED_SERVERS = listOf("1.1.1.1", "1.0.0.1")

        /** Fréquence des nouvelles envoyées à l'espace parent (et des réponses reçues). */
        private const val SYNC_EVERY_MINUTES = 5L

        /** Le tunnel est ouvert (il peut l'être pendant une pause, avec le VPN toujours activé). */
        @Volatile
        var isRunning = false
            private set

        /** Le filtrage agit vraiment : tunnel ouvert et pas de pause du parent. */
        fun isProtecting(context: android.content.Context): Boolean =
            isRunning && !ProtectionState.isPaused(context)

        /** VPN permanent activé dans les paramètres d'Android (null : inconnu, avant Android 10). */
        @Volatile
        var alwaysOnEnabled: Boolean? = null
            private set

        /** « Bloquer les connexions sans VPN » : coupe Internet avec un VPN qui ne transporte que le DNS. */
        @Volatile
        var lockdownEnabled: Boolean? = null
            private set

        /** Compteurs depuis le démarrage, affichés sur l'écran principal. */
        val queries = AtomicInteger()
        val blocked = AtomicInteger()
        val rewritten = AtomicInteger()
    }

    private var tunnel: ParcelFileDescriptor? = null
    private var reader: Thread? = null
    private var workers: ExecutorService? = null
    private var syncer: ScheduledExecutorService? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_STOP -> {
                // Le parent désactive : la pause est gardée, même si Android relance le service.
                ProtectionState.setPaused(this, true)
                if (!alwaysOnNow()) {
                    stopVpn()
                    stopSelf()
                    return START_NOT_STICKY
                }
                // VPN toujours activé : Android relancerait aussitôt GUARDIAN. Le tunnel
                // reste ouvert, mais les requêtes passent sans filtrage (voir respond).
                Log.i(TAG, "Protection en pause (VPN toujours activé)")
            }
            ACTION_START -> ProtectionState.setPaused(this, false)
            // Démarrage par le système (VPN toujours activé, redémarrage) : la pause est respectée.
            else -> if (ProtectionState.isPaused(this) && !alwaysOnNow()) {
                stopSelf()
                return START_NOT_STICKY
            }
        }
        startVpn()
        return START_STICKY
    }

    private fun alwaysOnNow(): Boolean = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && isAlwaysOn

    /** Le VPN a été coupé hors de GUARDIAN (paramètres du téléphone, autre VPN). */
    override fun onRevoke() {
        // Une coupure pendant une pause voulue par le parent n'est pas une alerte.
        if (!ProtectionState.isPaused(this)) ProtectionEvents(this).recordCut()
        stopVpn()
        // Prévenir le parent tout de suite, si le téléphone est relié.
        val context = applicationContext
        Thread({ syncQuietly(context) }, "guardian-cut").start()
        stopSelf()
    }

    override fun onDestroy() {
        stopVpn()
        super.onDestroy()
    }

    @Synchronized
    private fun startVpn() {
        if (tunnel != null) return
        val configureIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE,
        )
        val established = Builder()
            .setSession(getString(R.string.app_name))
            .addAddress(TUNNEL_ADDRESS, 32)
            .addDnsServer(DNS_ADDRESS)
            .addRoute(DNS_ADDRESS, 32)
            .setConfigureIntent(configureIntent)
            .establish()
        if (established == null) {
            Log.w(TAG, "Autorisation VPN absente ou retirée")
            stopSelf()
            return
        }
        queries.set(0)
        blocked.set(0)
        rewritten.set(0)
        tunnel = established
        workers = Executors.newFixedThreadPool(8)
        isRunning = true
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            alwaysOnEnabled = isAlwaysOn
            lockdownEnabled = isLockdownEnabled
        }
        reader = Thread({ readLoop(established) }, "guardian-dns").also { it.start() }
        val context = applicationContext
        syncer = Executors.newSingleThreadScheduledExecutor().also {
            it.scheduleWithFixedDelay({ syncQuietly(context) }, 5, SYNC_EVERY_MINUTES * 60, TimeUnit.SECONDS)
        }
        Log.i(TAG, "Protection activée")
    }

    /** Envoie l'état de la protection à l'espace parent et applique ses réponses. */
    private fun syncQuietly(context: android.content.Context) {
        if (!RemoteStore(context).isPaired) return
        try {
            RemoteSync.sync(context)
        } catch (e: Exception) {
            Log.w(TAG, "Espace parent injoignable : ${e.message}")
        }
    }

    @Synchronized
    private fun stopVpn() {
        isRunning = false
        reader?.interrupt()
        reader = null
        workers?.shutdownNow()
        workers = null
        syncer?.shutdownNow()
        syncer = null
        try {
            tunnel?.close()
        } catch (e: IOException) {
            Log.w(TAG, "Fermeture du tunnel", e)
        }
        tunnel = null
    }

    /** Lit les paquets du tunnel et confie chaque requête DNS à un fil de travail. */
    private fun readLoop(tunnel: ParcelFileDescriptor) {
        val input = FileInputStream(tunnel.fileDescriptor)
        val output = FileOutputStream(tunnel.fileDescriptor)
        val buffer = ByteArray(32767)
        val pollFd = StructPollfd()
        pollFd.fd = tunnel.fileDescriptor
        pollFd.events = OsConstants.POLLIN.toShort()
        val errorEvents = OsConstants.POLLERR or OsConstants.POLLHUP or OsConstants.POLLNVAL
        try {
            while (isRunning && !Thread.currentThread().isInterrupted) {
                // Attente d'un paquet, avec un délai pour vérifier régulièrement l'arrêt.
                val ready = try {
                    Os.poll(arrayOf(pollFd), 1000)
                } catch (e: ErrnoException) {
                    if (e.errno == OsConstants.EINTR) continue else throw e
                }
                if (ready == 0) continue
                if ((pollFd.revents.toInt() and errorEvents) != 0) break
                val length = input.read(buffer)
                if (length <= 0) continue
                val packet = Ipv4.parseUdp(buffer, length) ?: continue
                if (packet.destinationPort != DNS_PORT) continue
                try {
                    workers?.execute { answer(packet, output) }
                } catch (e: RejectedExecutionException) {
                    break // arrêt en cours
                }
            }
        } catch (e: Exception) {
            if (isRunning) Log.e(TAG, "Lecture du tunnel interrompue", e)
        }
    }

    private fun answer(packet: UdpPacket, output: FileOutputStream) {
        queries.incrementAndGet()
        val query = packet.payload
        val response = respond(query) ?: return
        val reply = Ipv4.buildUdp(
            source = packet.destinationAddress,
            sourcePort = packet.destinationPort,
            destination = packet.sourceAddress,
            destinationPort = packet.sourcePort,
            payload = response,
        )
        try {
            synchronized(output) { output.write(reply) }
        } catch (e: IOException) {
            if (isRunning) Log.w(TAG, "Réponse DNS non écrite", e)
        }
    }

    /** Applique [FilterPolicy] à la requête ; null si aucun serveur n'a répondu. */
    private fun respond(query: ByteArray): ByteArray? {
        // Pause demandée par le parent : aucun filtrage.
        if (ProtectionState.isPaused(this)) return forward(query, UNFILTERED_SERVERS)
        val question = Dns.parseQuery(query) ?: return forward(query)
        return when (val decision = FilterPolicy.decide(question.name)) {
            Decision.Allow ->
                if (SiteAllowList.isAllowed(this, question.name)) forward(query, UNFILTERED_SERVERS) else forward(query)
            Decision.Block -> {
                blocked.incrementAndGet()
                Dns.errorResponse(query, question, Dns.RCODE_NXDOMAIN)
            }
            is Decision.Rewrite -> {
                rewritten.incrementAndGet()
                rewrite(query, question, decision.target)
            }
        }
    }

    /**
     * Répond pour le nom demandé avec les adresses de [target] (par exemple
     * restrict.youtube.com). Les autres types d'enregistrement reçoivent une réponse
     * vide : ainsi, aucun indice ne mène aux adresses non protégées.
     */
    private fun rewrite(query: ByteArray, question: DnsQuestion, target: String): ByteArray {
        if (question.type != Dns.TYPE_A && question.type != Dns.TYPE_AAAA) {
            return Dns.addressResponse(query, question, emptyList(), REWRITE_TTL_SECONDS)
        }
        val upstream = forward(Dns.buildQuery(question.id, target, question.type))
            ?: return Dns.errorResponse(query, question, Dns.RCODE_SERVFAIL)
        val addresses = Dns.answerAddresses(upstream, question.type)
        return Dns.addressResponse(query, question, addresses, REWRITE_TTL_SECONDS)
    }

    /** Transmet une requête au serveur familial ; essaie le second en cas d'échec. */
    private fun forward(query: ByteArray, servers: List<String> = UPSTREAM_SERVERS): ByteArray? {
        for (server in servers) {
            try {
                DatagramSocket().use { socket ->
                    // Ce socket ne doit pas repasser par notre propre VPN.
                    protect(socket)
                    socket.soTimeout = UPSTREAM_TIMEOUT_MS
                    socket.send(DatagramPacket(query, query.size, InetAddress.getByName(server), DNS_PORT))
                    val buffer = ByteArray(4096)
                    val received = DatagramPacket(buffer, buffer.size)
                    socket.receive(received)
                    return buffer.copyOf(received.length)
                }
            } catch (e: IOException) {
                Log.w(TAG, "Serveur DNS $server injoignable", e)
            }
        }
        return null
    }
}
