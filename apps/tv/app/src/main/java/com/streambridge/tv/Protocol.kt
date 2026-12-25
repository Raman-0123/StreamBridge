package com.streambridge.tv

import org.json.JSONObject
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.net.URI
import java.security.MessageDigest
import java.security.SecureRandom

fun mediaUrl(input: String, web: Boolean = false): String? {
    val value = input.trim()
    if (value.length !in 1..8192 || value.any { it.isWhitespace() || it.isISOControl() }) return null
    val uri = runCatching { URI(value).parseServerAuthority() }.getOrNull() ?: return null
    if (uri.scheme != "https" || uri.host.isNullOrBlank() || uri.userInfo != null ||
        uri.port !in 1..65535 && uri.port != -1 || uri.fragment != null) return null
    val path = uri.path.lowercase()
    if (!web && !path.endsWith(".mp4") && !path.endsWith(".m3u8")) return null
    return value
}

class Protocol(
    private val now: () -> Long,
    private val status: () -> JSONObject,
    private val command: (String, String, Long) -> Boolean,
    private val changed: () -> Unit,
    private val file: (JSONObject) -> Boolean = { false }
) {
    private val random = SecureRandom()
    private fun secret() = ByteArray(32).also(random::nextBytes).joinToString("") { "%02x".format(it) }
    private fun matches(a: String, b: String) = MessageDigest.isEqual(a.toByteArray(), b.toByteArray())
    private var ticket = ""
    private var token = ""
    private var sequence = 0L
    private var expires = 0L
    private var attempts = 0
    private var approved = false
    var code by mutableStateOf("")
        private set
    var pending by mutableStateOf(false)
        private set
    var connected by mutableStateOf(false)
        private set

    @Synchronized fun begin() {
        code = (100000 + random.nextInt(900000)).toString()
        expires = now() + 120000
        attempts = 0
        ticket = ""
        approved = false
        pending = false
        changed()
    }

    @Synchronized fun cancel() {
        code = ""
        ticket = ""
        pending = false
        approved = false
        changed()
    }

    @Synchronized fun approve() {
        if (pending && now() < expires) {
            pending = false
            approved = true
            changed()
        }
    }

    @Synchronized fun revoke() {
        token = ""
        connected = false
        cancel()
    }

    @Synchronized fun handle(body: String): JSONObject {
        val request = runCatching { JSONObject(body) }.getOrNull() ?: return error("invalid")
        if (request.opt("v") != 1) return error("version")
        val op = request.optString("op")
        if (body.length > 16384 && op != "chunk") return error("size")
        if (op == "pair" || op == "confirm") {
            if (code.isEmpty() || now() >= expires) {
                cancel()
                return error("expired")
            }
            if (op == "pair") {
                if (ticket.isNotEmpty()) return error("busy")
                if (!matches(code, request.optString("code"))) {
                    if (++attempts >= 5) cancel()
                    return error("code")
                }
                ticket = secret()
                pending = true
                changed()
                return JSONObject().put("ticket", ticket)
            }
            if (ticket.isEmpty() || !matches(ticket, request.optString("ticket"))) return error("denied")
            if (!approved) return JSONObject().put("pending", true)
            if (connected) {
                connected = false
                changed()
            }
            token = secret()
            connected = true
            sequence = 0
            cancel()
            return JSONObject().put("token", token)
        }
        if (token.isEmpty() || !matches(token, request.optString("token"))) return error("denied")
        if (op == "status") return status().put("next", sequence + 1)
        val seq = request.opt("seq")
        if (seq !is Int && seq !is Long || request.optLong("seq") != sequence + 1) return error("sequence")
        val url = when (op) {
            "load", "web" -> mediaUrl(request.optString("url"), op == "web") ?: return error("url")
            "play", "pause", "seek", "revoke", "file", "chunk", "stopFile" -> ""
            else -> return error("invalid")
        }
        val position = request.optLong("ms", -1)
        if (op == "seek" && (position !in 0..604800000 || request.opt("ms") !is Int && request.opt("ms") !is Long)) return error("seek")
        sequence++
        if (op == "revoke") revoke()
        else if (op in listOf("file", "chunk", "stopFile")) {
            if (!file(request)) return error("range")
        }
        else if (!command(op, url, position)) return error("unavailable")
        return JSONObject().put("ok", true)
    }

    private fun error(reason: String) = JSONObject().put("error", reason)
}
