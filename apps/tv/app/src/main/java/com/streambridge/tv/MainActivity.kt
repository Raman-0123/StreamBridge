package com.streambridge.tv

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.*
import androidx.media3.common.*
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.*
import org.json.JSONObject
import java.util.concurrent.FutureTask
import java.util.concurrent.TimeUnit

@UnstableApi
class MainActivity : ComponentActivity() {
    lateinit var player: ExoPlayer
    var page by mutableStateOf("Home")
    var message by mutableStateOf("")
    var title by mutableStateOf("")
    var current by mutableStateOf("")
    var web by mutableStateOf("")
    var revision by mutableIntStateOf(0)
    var lan by mutableStateOf<Lan?>(null)
    val library = mutableStateListOf<String>()
    val progress = mutableStateMapOf<String, Long>()
    var selected by mutableStateOf("")
    private var source: PhoneSource? = null
    val protocol: Protocol = Protocol(SystemClock::elapsedRealtime, ::status, ::execute,
        {
            if (!protocolConnected()) disconnectFile()
        }, ::fileCommand)

    private fun protocolConnected() = protocol.connected

    private fun disconnectFile() {
        if (source != null) {
            source?.disconnect()
            source = null
            player.stop()
            page = "Home"
        }
    }

    private fun fileCommand(data: JSONObject): Boolean {
        val id = data.optString("id")
        if (!id.matches(Regex("[a-zA-Z0-9-]{1,64}"))) return false
        if (data.optString("op") == "file") {
            val size = data.optLong("size")
            if (size !in 1..1099511627776L) return false
            navigate("Player")
            current = ""
            val input = PhoneSource(id, size)
            source = input
            title = "Phone video"
            val item = MediaItem.fromUri("streambridge://file/$id")
            player.setMediaSource(androidx.media3.exoplayer.source.ProgressiveMediaSource.Factory { input }.createMediaSource(item))
            player.prepare()
            player.play()
            return true
        }
        val input = source?.takeIf { it.id == id } ?: return false
        if (data.optString("op") == "stopFile") {
            disconnectFile()
            return true
        }
        val bytes = runCatching { android.util.Base64.decode(data.optString("data"), android.util.Base64.NO_WRAP) }.getOrNull() ?: return false
        return input.deliver(data.optLong("offset", -1), bytes)
    }

    private fun <T> main(action: () -> T): T? {
        val task = FutureTask(action)
        runOnUiThread(task)
        return runCatching { task.get(3, TimeUnit.SECONDS) }.getOrElse { task.cancel(false); null }
    }

    private val picker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri?.scheme == "content") play(uri.toString())
    }

    fun pick() {
        val request = ActivityResultContracts.OpenDocument().createIntent(this, arrayOf("video/*"))
        val handler = request.resolveActivity(packageManager)
        if (handler?.packageName == "com.android.tv.frameworkpackagestubs") {
            message = "This TV has no file picker. Open a video in a file manager and choose StreamBridge."
            return
        }
        try { picker.launch(arrayOf("video/*")) }
        catch (_: ActivityNotFoundException) { message = "This TV has no system file picker." }
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        player = ExoPlayer.Builder(this).setSeekBackIncrementMs(10000).setSeekForwardIncrementMs(10000)
            .setLoadControl(DefaultLoadControl.Builder()
            .setBufferDurationsMs(10000, 30000, 1500, 3000)
            .setTargetBufferBytes(48 * 1024 * 1024).setPrioritizeTimeOverSizeThresholds(false).build()).build()
        player.addListener(object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
                revision++
                window.decorView.keepScreenOn = player.isPlaying
            }
        })
        setContent { StreamBridge(this) }
        val incoming = intent.data
        if (intent.action == Intent.ACTION_VIEW && incoming?.scheme == "content" &&
            intent.type?.startsWith("video/") == true && intent.flags and Intent.FLAG_GRANT_READ_URI_PERMISSION != 0) {
            play(incoming.toString())
        }
    }

    override fun onStart() {
        super.onStart()
        lan = runCatching { Lan(this) { body -> main { protocol.handle(body).toString() } ?: "{}" } }.getOrNull()
        if (page == "Connect phone") protocol.begin()
    }

    override fun onStop() {
        player.pause()
        lan?.stop()
        lan = null
        protocol.revoke()
        super.onStop()
    }

    override fun onDestroy() {
        player.release()
        super.onDestroy()
    }

    fun navigate(target: String) {
        if (page == "Connect phone") protocol.cancel()
        if (page == "Player") {
            if (current.isNotEmpty() && player.playerError == null) {
                if (player.playbackState == Player.STATE_ENDED) progress.remove(current)
                else if (player.currentPosition > 0 && player.isCurrentMediaItemSeekable) progress[current] = player.currentPosition
            }
            disconnectFile()
            player.stop()
        }
        message = ""
        page = target
        if (target == "Connect phone" && !protocol.connected) protocol.begin()
    }

    fun play(url: String, resume: Boolean = false) {
        navigate("Player")
        current = url
        val uri = Uri.parse(url)
        title = if (uri.scheme == "content") "TV video" else uri.host.orEmpty()
        library.remove(url)
        library.add(0, url)
        if (!resume) progress.remove(url)
        val item = MediaItem.Builder().setUri(uri)
        if (uri.path?.endsWith(".m3u8", true) == true) item.setMimeType(MimeTypes.APPLICATION_M3U8)
        val start = progress[url] ?: 0L
        if (uri.scheme == "https") {
            val network = androidx.media3.datasource.DefaultHttpDataSource.Factory()
                .setConnectTimeoutMs(10000).setReadTimeoutMs(15000)
            val media = androidx.media3.exoplayer.source.DefaultMediaSourceFactory(network).createMediaSource(item.build())
            if (start == 0L) player.setMediaSource(media) else player.setMediaSource(media, start)
        } else player.setMediaItem(item.build(), start)
        player.prepare()
        player.play()
    }

    private fun execute(op: String, url: String, ms: Long): Boolean {
        if (op == "load") { play(url); return true }
        if (op == "web") { web = url; navigate("Online player"); return true }
        if (page != "Player" || player.playerError != null) return false
        when (op) {
            "pause" -> player.pause()
            "play" -> {
                if (player.playbackState == Player.STATE_ENDED) player.seekTo(0)
                player.play()
            }
            "seek" -> {
                if (!player.isCurrentMediaItemSeekable) return false
                player.seekTo(ms.coerceAtMost(player.duration.takeIf { it > 0 } ?: ms))
            }
        }
        return true
    }

    fun status(): JSONObject {
        val state = when {
            page == "Online player" -> "Website controls"
            page != "Player" -> "Idle"
            player.playerError != null -> "Playback failed"
            player.playbackState == Player.STATE_BUFFERING -> "Buffering"
            player.playbackState == Player.STATE_ENDED -> "Finished"
            player.isPlaying -> "Playing"
            else -> "Paused"
        }
        val result = JSONObject().put("state", state).put("title", if (page == "Player") title else "")
            .put("position", if (page == "Player") player.currentPosition else 0)
            .put("duration", if (page == "Player") player.duration.coerceAtLeast(0) else 0)
            .put("seekable", page == "Player" && player.isCurrentMediaItemSeekable)
        source?.let { input ->
            result.put("file", input.id)
            input.pending?.let { result.put("offset", it.offset).put("count", it.count) }
        }
        return result
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent): Boolean {
        if (page == "Player") {
            val op = when (keyCode) {
                KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> if (player.playWhenReady) "pause" else "play"
                KeyEvent.KEYCODE_MEDIA_PLAY -> "play"
                KeyEvent.KEYCODE_MEDIA_PAUSE -> "pause"
                KeyEvent.KEYCODE_MEDIA_FAST_FORWARD -> { player.seekForward(); return true }
                KeyEvent.KEYCODE_MEDIA_REWIND -> { player.seekBack(); return true }
                else -> null
            }
            if (op != null) { execute(op, "", 0); return true }
        }
        return super.onKeyDown(keyCode, event)
    }
}
