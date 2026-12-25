package com.streambridge.tv

import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class ProtocolTest {
    var clock = 0L
    val commands = mutableListOf<String>()
    val protocol = Protocol({ clock }, { JSONObject().put("state", "Idle") },
        { op, _, _ -> commands.add(op); true }, {})

    private fun request(op: String, vararg fields: Pair<String, Any>): JSONObject {
        val body = JSONObject().put("v", 1).put("op", op)
        fields.forEach { body.put(it.first, it.second) }
        return protocol.handle(body.toString())
    }

    @Test fun urls() {
        assertNotNull(mediaUrl("https://example.org/watch.MP4?key=123"))
        assertNotNull(mediaUrl("https://example.org/live.m3u8"))
        for (invalid in listOf("file:///a.mp4", "javascript:alert(1)", "https://a@b/x.mp4",
            "https://a/x.html?x=.mp4", "https://b:65536/x.mp4", "https://a/x.mp4\nfoo", "http://a/a.mp4")) {
            assertNull(mediaUrl(invalid))
        }
        assertNotNull(mediaUrl("https://example.org/player", true))
    }

    @Test fun rejectsUnapprovedAndExpiredPairing() {
        protocol.begin()
        val ticket = request("pair", "code" to protocol.code).getString("ticket")
        assertTrue(request("confirm", "ticket" to ticket).getBoolean("pending"))
        assertEquals("denied", request("confirm", "ticket" to "wrong").getString("error"))
        clock += 120001
        protocol.approve()
        assertEquals("expired", request("confirm", "ticket" to ticket).getString("error"))
        assertFalse(protocol.connected)
    }

    @Test fun commandsRequireTokenAndFreshSequence() {
        assertEquals("denied", request("play", "seq" to 1).getString("error"))
        protocol.begin()
        val ticket = request("pair", "code" to protocol.code).getString("ticket")
        protocol.approve()
        val token = request("confirm", "ticket" to ticket).getString("token")
        val auth = "token" to token
        assertEquals("expired", request("confirm", "ticket" to ticket).getString("error"))
        assertEquals("url", request("load", auth, "seq" to 1, "url" to "file:///x").getString("error"))
        assertTrue(request("load", auth, "seq" to 1, "url" to "https://example.org/movie.mp4").getBoolean("ok"))
        assertEquals("sequence", request("pause", auth, "seq" to 1).getString("error"))
        assertEquals("seek", request("seek", auth, "seq" to 2, "ms" to -1).getString("error"))
        assertEquals(2, request("status", auth).getInt("next"))
        assertTrue(request("revoke", auth, "seq" to 2).getBoolean("ok"))
        assertEquals("denied", request("play", auth, "seq" to 3).getString("error"))
        assertEquals(listOf("load"), commands)
    }

    @Test fun invalidRequestsAndGuessLimit() {
        assertEquals("version", protocol.handle("{}").getString("error"))
        assertEquals("invalid", protocol.handle("malformed").getString("error"))
        protocol.begin()
        repeat(5) { request("pair", "code" to "000000") }
        assertEquals("", protocol.code)
    }
}
