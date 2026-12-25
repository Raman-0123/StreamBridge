package com.streambridge.tv

import android.content.Context
import android.net.ConnectivityManager
import android.net.nsd.*
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import fi.iki.elonen.NanoHTTPD
import java.math.BigInteger
import java.net.Inet4Address
import java.security.*
import javax.net.ssl.*
import javax.security.auth.x500.X500Principal

class Lan(context: Context, private val handle: (String) -> String) : NanoHTTPD(0) {
    private val manager = context.getSystemService(NsdManager::class.java)
    private val network = context.getSystemService(ConnectivityManager::class.java)
    private val name = "streambridge-tls-ec"
    private val registration = object : NsdManager.RegistrationListener {
        override fun onServiceRegistered(info: NsdServiceInfo) {}
        override fun onServiceUnregistered(info: NsdServiceInfo) {}
        override fun onRegistrationFailed(info: NsdServiceInfo, code: Int) {}
        override fun onUnregistrationFailed(info: NsdServiceInfo, code: Int) {}
    }
    val pin: String
    val address: String? get() = network.getLinkProperties(network.activeNetwork)?.linkAddresses
        ?.firstOrNull { it.address is Inet4Address }?.let { "${it.address.hostAddress}:$listeningPort" }

    init {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (!store.containsAlias(name)) {
            KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore").apply {
                initialize(KeyGenParameterSpec.Builder(name, KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY)
                    .setAlgorithmParameterSpec(java.security.spec.ECGenParameterSpec("secp256r1"))
                    .setDigests(KeyProperties.DIGEST_NONE, KeyProperties.DIGEST_SHA256)
                    .setCertificateSubject(X500Principal("CN=StreamBridge"))
                    .setCertificateSerialNumber(BigInteger.ONE).build())
                generateKeyPair()
            }
        }
        pin = MessageDigest.getInstance("SHA-256").digest(store.getCertificate(name).encoded).joinToString("") { "%02x".format(it) }
        val identity = store.getEntry(name, null) as KeyStore.PrivateKeyEntry
        val keys = object : X509ExtendedKeyManager() {
            override fun chooseServerAlias(type: String, issuers: Array<out Principal>?, socket: java.net.Socket?) =
                name.takeIf { type == "EC" }
            override fun chooseEngineServerAlias(type: String, issuers: Array<out Principal>?, engine: SSLEngine?) =
                name.takeIf { type == "EC" }
            override fun getServerAliases(type: String, issuers: Array<out Principal>?) = arrayOf(name).takeIf { type == "EC" }
            override fun getPrivateKey(alias: String?) = identity.privateKey.takeIf { alias == name }
            override fun getCertificateChain(alias: String?) =
                arrayOf(identity.certificate as java.security.cert.X509Certificate).takeIf { alias == name }
            override fun getClientAliases(type: String?, issuers: Array<out Principal>?) = null
            override fun chooseClientAlias(types: Array<out String>?, issuers: Array<out Principal>?, socket: java.net.Socket?) = null
        }
        val tls = SSLContext.getInstance("TLS").apply { init(arrayOf(keys), null, null) }
        makeSecure(tls.serverSocketFactory, arrayOf("TLSv1.2", "TLSv1.3").filter { it in tls.supportedSSLParameters.protocols }.toTypedArray())
        start(6000, true)
        runCatching {
            manager.registerService(NsdServiceInfo().apply {
                serviceName = "StreamBridge ${pin.take(4)}"
                serviceType = "_streambridge._tcp."
                port = listeningPort
            }, NsdManager.PROTOCOL_DNS_SD, registration)
        }
    }

    override fun stop() {
        runCatching { manager.unregisterService(registration) }
        super.stop()
    }

    // Keep the fixed response length available to clients enforcing the response cap.
    override fun useGzipWhenAccepted(response: Response) = false

    override fun serve(session: IHTTPSession): Response {
        val length = session.headers["content-length"]?.toIntOrNull() ?: 0
        if (session.method != Method.POST || session.uri != "/v1" || length !in 1..360000 ||
            session.headers.containsKey("transfer-encoding")) {
            return newFixedLengthResponse(Response.Status.BAD_REQUEST, MIME_PLAINTEXT, "Invalid request")
        }
        val data = ByteArray(length)
        java.io.DataInputStream(session.inputStream).readFully(data)
        val body = String(data, Charsets.UTF_8)
        val result = handle(body)
        return newFixedLengthResponse(Response.Status.OK, "application/json", result).apply {
            addHeader("Cache-Control", "no-store")
            closeConnection(true)
        }
    }
}
