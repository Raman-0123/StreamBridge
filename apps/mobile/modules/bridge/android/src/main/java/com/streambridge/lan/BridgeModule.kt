package com.streambridge.lan

import android.content.Context
import android.net.nsd.*
import android.net.Uri
import android.util.Base64
import java.io.File
import java.io.RandomAccessFile
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import java.net.*
import java.security.MessageDigest
import java.security.cert.X509Certificate
import java.util.concurrent.TimeUnit
import javax.net.ssl.*

class BridgeModule : Module() {
    private val nsd by lazy {
        appContext.reactContext!!.getSystemService(Context.NSD_SERVICE) as NsdManager
    }
    private var listener: NsdManager.DiscoveryListener? = null
    private fun stop() {
        listener?.let { runCatching { nsd.stopServiceDiscovery(it) } }
        listener = null
    }

    override fun definition() = ModuleDefinition {
        Name("StreamBridgeLan")
        Events("device")
        // FileSystem's Android position parameter is Int. Keep offsets above 2 GiB intact.
        AsyncFunction("readRange") { uri: String, position: Double, length: Int ->
            val root = File(appContext.reactContext!!.cacheDir, "DocumentPicker").canonicalFile
            val file = File(requireNotNull(Uri.parse(uri).path)).canonicalFile
            require(file.parentFile == root && length in 1..262144)
            require(position >= 0 && position <= file.length() - length)
            val bytes = ByteArray(length)
            RandomAccessFile(file, "r").use {
                it.seek(position.toLong())
                it.readFully(bytes)
            }
            Base64.encodeToString(bytes, Base64.NO_WRAP)
        }
        Function("stop") { stop() }
        OnDestroy { stop() }
        Function("discover") {
            stop()
            val discovery = object : NsdManager.DiscoveryListener {
                override fun onDiscoveryStarted(type: String) {}
                override fun onDiscoveryStopped(type: String) {}
                override fun onStopDiscoveryFailed(type: String, code: Int) {}
                override fun onStartDiscoveryFailed(type: String, code: Int) { stop() }
                override fun onServiceLost(info: NsdServiceInfo) {}
                override fun onServiceFound(info: NsdServiceInfo) {
                    if (listener !== this) return
                    nsd.resolveService(info, object : NsdManager.ResolveListener {
                        override fun onResolveFailed(info: NsdServiceInfo, code: Int) {}
                        override fun onServiceResolved(info: NsdServiceInfo) {
                            val host = info.host as? Inet4Address ?: return
                            sendEvent("device", mapOf("address" to "${host.hostAddress}:${info.port}", "name" to info.serviceName))
                        }
                    })
                }
            }
            listener = discovery
            nsd.discoverServices("_streambridge._tcp.", NsdManager.PROTOCOL_DNS_SD, discovery)
        }
        AsyncFunction("request") { address: String, pin: String, body: String ->
            try { exchange(address, pin, body) } catch (_: Exception) { "" }
        }
    }

    private fun exchange(address: String, pin: String, body: String): String {
        require(address.matches(Regex("[0-9.]+:[0-9]{1,5}")))
        require(pin.isEmpty() && body == "" || pin.matches(Regex("[a-f0-9]{64}")))
        var observed = ""
        val trust = object : X509TrustManager {
            override fun getAcceptedIssuers() = emptyArray<X509Certificate>()
            override fun checkClientTrusted(chain: Array<X509Certificate>, auth: String) = error("Client certificate")
            override fun checkServerTrusted(chain: Array<X509Certificate>, auth: String) {
                val leaf = chain.first()
                leaf.checkValidity()
                observed = MessageDigest.getInstance("SHA-256").digest(leaf.encoded).joinToString("") { "%02x".format(it) }
                if (observed != pin) throw java.security.cert.CertificateException()
            }
        }
        val context = SSLContext.getInstance("TLS")
        context.init(null, arrayOf(trust), null)
        val client = OkHttpClient.Builder()
            .sslSocketFactory(context.socketFactory, trust)
            .hostnameVerifier { _, _ -> pin.isNotEmpty() && pin == observed }
            .proxy(Proxy.NO_PROXY).followRedirects(false).retryOnConnectionFailure(false)
            .callTimeout(6, TimeUnit.SECONDS).build()
        val request = Request.Builder().url("https://$address/v1").header("Accept-Encoding", "identity")
            .post(body.toRequestBody("application/json".toMediaType())).build()
        return try {
            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful || response.body!!.contentLength() !in 1L..16384L) "" else response.body!!.string()
            }
        } catch (_: Exception) {
            if (pin.isEmpty()) observed else ""
        } finally {
            client.connectionPool.evictAll()
            client.dispatcher.executorService.shutdown()
        }
    }
}
