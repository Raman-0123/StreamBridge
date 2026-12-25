@file:androidx.media3.common.util.UnstableApi
package com.streambridge.tv

import android.graphics.Bitmap
import android.net.Uri
import androidx.media3.common.C
import androidx.media3.common.TrackSelectionOverride
import androidx.media3.exoplayer.ExoPlayer
import androidx.tv.material3.Card
import android.webkit.*
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.focus.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.input.key.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.ui.PlayerView
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import kotlinx.coroutines.delay

private val cream = Color(0xfff4f1ec)
private val lavender = Color(0xffc5b4ec)

@Composable
private fun Action(label: String, primary: Boolean = false, first: Boolean = false, action: () -> Unit) {
    val focus = remember { FocusRequester() }
    var selected by remember { mutableStateOf(false) }
    val scheme = MaterialTheme.colorScheme
    val shape = RoundedCornerShape(10.dp)
    val fill = if (primary) scheme.primary else scheme.surfaceVariant
    Button(action, Modifier.focusRequester(focus).onFocusChanged { selected = it.isFocused }
        .border(3.dp, if (selected) scheme.primary else Color.Transparent, shape)
        .padding(5.dp).heightIn(min = 48.dp), shape = shape,
        colors = ButtonDefaults.buttonColors(containerColor = fill,
            contentColor = if (primary) scheme.onPrimary else scheme.onSurface)) {
        Text(label, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
    }
    if (first) LaunchedEffect(Unit) { focus.requestFocus() }
}

@Composable
fun StreamBridge(tv: MainActivity) {
    val prefs = remember { tv.getSharedPreferences("display", 0) }
    var mode by remember { mutableStateOf(prefs.getString("appearance", "Dark")) }
    val dark = mode == "Dark" || mode == "System" && isSystemInDarkTheme()
    val palette = if (dark) darkColorScheme(background = Color(0xff121315), surfaceVariant = Color(0xff25262a),
        onSurface = cream, primary = lavender, onPrimary = Color(0xff232226), onSurfaceVariant = Color(0xffafafb4))
    else lightColorScheme(background = Color(0xfff7f4ee), surfaceVariant = Color(0xffe7e0d7),
        onSurface = Color(0xff232226), primary = Color(0xff604686), onPrimary = Color.White, onSurfaceVariant = Color(0xff57545b))
    val page = tv.page
    BackHandler(page != "Home") {
        tv.navigate(when (page) {
            "Video link", "Google Drive", "From phone" -> "Add"
            "Details" -> "Library"
            "Sign in", "Sign up" -> "Account"
            "Account" -> "Settings"
            else -> "Home"
        })
    }
    MaterialTheme(colorScheme = palette) {
        key(page) {
            if (page == "Player") Playback(tv)
            else if (page == "Online player") Website(tv)
            else Column(Modifier.fillMaxSize().background(palette.background).padding(horizontal = 46.dp, vertical = 22.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("▶  StreamBridge", fontSize = 22.sp, color = palette.onSurface, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.weight(1f))
                    listOf("Home", "Library", "Add", "Settings").forEach {
                        Action(it, it == page) { tv.navigate(it) }
                    }
                    Spacer(Modifier.weight(1f))
                    Action(if (tv.protocol.connected) "Manage phone" else "Connect phone") { tv.navigate("Connect phone") }
                }
                Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (page != "Home") Text(page, color = palette.onSurface, fontSize = 32.sp, fontWeight = FontWeight.Bold)
                    when (page) {
                        "Home" -> {
                            Hero(tv)
                            Text("Your videos", fontSize = 24.sp, color = palette.onSurface)
                            Videos(tv)
                        }
                        "Library" -> {
                            var query by remember { mutableStateOf("") }
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Action("Add a video", true, true) { tv.navigate("Add") }
                                OutlinedTextField(query, { query = it }, singleLine = true,
                                    placeholder = { Text("Search this session") }, modifier = Modifier.width(330.dp))
                            }
                            Videos(tv, query)
                        }
                        "Details" -> {
                            val url = tv.selected
                            val resume = tv.progress[url]
                            Text(videoName(url), fontSize = 26.sp, color = palette.onSurface)
                            Text(videoSource(url), color = palette.onSurfaceVariant)
                            Row {
                                if (resume != null) Action("Resume at ${clock(resume)}", true, true) { tv.play(url, true) }
                                Action(if (resume != null) "Start over" else "Play", resume == null, resume == null) { tv.play(url) }
                                Action("Remove from library") {
                                    tv.library.remove(url)
                                    tv.progress.remove(url)
                                    tv.navigate("Library")
                                }
                            }
                        }
                        "Add" -> {
                            Action("Choose a TV file", true, true) { tv.pick() }
                            listOf("Video link", "Google Drive", "From phone").forEach { Action(it) { tv.navigate(it) } }
                        }
                        "Video link" -> {
                            var input by remember { mutableStateOf("") }
                            OutlinedTextField(input, { input = it }, label = { Text("HTTPS video link") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                            Row {
                                Action("Play MP4 or HLS", true, true) {
                                    mediaUrl(input)?.let(tv::play) ?: run { tv.message = "Enter a direct HTTPS .mp4 or .m3u8 link." }
                                }
                                Action("Open website") {
                                    mediaUrl(input, true)?.let { tv.web = it; tv.navigate("Online player") }
                                        ?: run { tv.message = "Enter an authorized HTTPS page." }
                                }
                            }
                        }
                        "Connect phone" -> Pairing(tv)
                        "Settings" -> {
                            Text("Appearance", fontSize = 20.sp, color = palette.onSurface)
                            Row {
                                listOf("System", "Light", "Dark").forEach {
                                    Action(it, it == mode, it == mode) {
                                        mode = it
                                        prefs.edit().putString("appearance", it).apply()
                                    }
                                }
                            }
                            Action("Account · Guest") { tv.navigate("Account") }
                            Action("Connect phone") { tv.navigate("Connect phone") }
                        }
                        "Account" -> {
                            Text("Guest mode · Watch your videos without an account.", color = palette.onSurface)
                            Action("Continue as guest", true, true) { tv.navigate("Home") }
                            Action("Sign in") { tv.navigate("Sign in") }
                            Action("Sign up") { tv.navigate("Sign up") }
                        }
                        else -> {
                            Text(when (page) {
                                "Google Drive" -> "On your paired phone, choose Google Drive and select a video from the Drive file provider."
                                "From phone" -> "Pair your phone, then choose a video in From this phone. Keep the phone app open."
                                else -> "Account services are unavailable. Continue as a guest."
                            }, fontSize = 18.sp, color = palette.onSurface)
                            if (page in listOf("From phone", "Google Drive"))
                                Action("Connect phone", true, true) { tv.navigate("Connect phone") }
                            else Action("Continue as guest", true, true) { tv.navigate("Home") }
                        }
                    }
                    if (tv.message.isNotEmpty()) Text(tv.message, color = palette.error, fontSize = 17.sp)
                }
            }
        }
    }
}

@Composable
private fun Hero(tv: MainActivity) {
    Box(Modifier.fillMaxWidth().height(310.dp)) {
        Image(painterResource(R.drawable.meridian), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        Box(Modifier.fillMaxSize().background(Brush.horizontalGradient(listOf(Color(0xff111417), Color(0xbb111417), Color.Transparent))))
        Column(Modifier.align(Alignment.BottomStart).padding(22.dp)) {
            val video = tv.library.firstOrNull()
            Text(if (video == null) "WELCOME TO STREAMBRIDGE" else "FROM YOUR LIBRARY", color = Color(0xfff2d8aa), letterSpacing = 2.sp, fontSize = 13.sp)
            Text(video?.let(::videoName) ?: "Your videos,\non your TV.", fontSize = 52.sp, lineHeight = 54.sp,
                maxLines = 2, modifier = Modifier.fillMaxWidth(.75f), fontWeight = FontWeight.SemiBold, color = cream)
            Text(video?.let(::videoSource) ?: "Play a file or send a link from your phone.", color = cream, fontSize = 18.sp)
            Spacer(Modifier.height(18.dp))
            Row {
                if (video != null) {
                    Action(if (tv.progress.containsKey(video)) "Resume" else "Play", true, true) { tv.play(video, true) }
                    Action("Details") { tv.selected = video; tv.navigate("Details") }
                }
                Action("＋ Add a video", video == null, video == null) { tv.navigate("Add") }
                if (video == null) Action("Connect phone") { tv.navigate("Connect phone") }
            }
        }
    }
}

private fun clock(ms: Long) = "%d:%02d".format(ms / 60000, ms / 1000 % 60)

private fun videoName(url: String): String {
    val uri = Uri.parse(url)
    if (uri.scheme == "content") return "TV video"
    return uri.lastPathSegment?.substringBeforeLast('.')?.take(48)?.replace('_', ' ') ?: "Video"
}

private fun videoSource(url: String) = when {
    url.startsWith("content:") -> "Local TV file"
    Uri.parse(url).path?.endsWith(".m3u8", true) == true -> "HLS  ·  ${Uri.parse(url).host}"
    else -> "MP4  ·  ${Uri.parse(url).host}"
}

@Composable
private fun Videos(tv: MainActivity, query: String = "") {
    if (tv.library.isEmpty()) Text("Add a video to start watching.", color = MaterialTheme.colorScheme.onSurfaceVariant)
    val matches = tv.library.filter { (videoName(it) + videoSource(it)).contains(query.trim(), true) }
    if (matches.isEmpty() && query.isNotBlank()) Text("No matching videos", color = MaterialTheme.colorScheme.onSurface)
    matches.chunked(3).forEach { group ->
        Row(Modifier.fillMaxWidth().padding(6.dp), horizontalArrangement = Arrangement.spacedBy(18.dp)) {
            group.forEach { url ->
                Card(onClick = { tv.selected = url; tv.navigate("Details") }, modifier = Modifier.weight(1f)) {
                    Box(Modifier.fillMaxWidth().height(132.dp)) {
                        Image(painterResource(R.drawable.meridian), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                        Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xf0101014))))
                            .padding(14.dp), verticalArrangement = Arrangement.Bottom) {
                            Text(videoName(url), color = cream, fontSize = 20.sp, maxLines = 1)
                            Text(tv.progress[url]?.let { "Resume · ${clock(it)}" } ?: videoSource(url), color = cream, maxLines = 1)
                        }
                    }
                }
            }
            repeat(3 - group.size) { Spacer(Modifier.weight(1f)) }
        }
    }
}

@Composable
private fun Pairing(tv: MainActivity) {
    val protocol = tv.protocol
    val lan = tv.lan
    val address = lan?.address
    if (lan == null || address == null) {
        Text("Connect this TV to Wi-Fi or Ethernet and reopen the app.", color = MaterialTheme.colorScheme.onSurface)
        return
    }
    LaunchedEffect(protocol.code) {
        if (protocol.code.isNotEmpty()) {
            delay(120000)
            protocol.cancel()
        }
    }
    if (protocol.connected) Action("Revoke phone access", first = true) { protocol.revoke() }
    if (protocol.code.isEmpty()) {
        Action("Pair a phone", true, !protocol.connected) { protocol.begin() }
        return
    }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(24.dp)) {
        val qr = remember(address, lan.pin) {
            val matrix = QRCodeWriter().encode("streambridge://pair/$address/${lan.pin}", BarcodeFormat.QR_CODE, 420, 420)
            Bitmap.createBitmap(420, 420, Bitmap.Config.ARGB_8888).apply {
                for (y in 0..419) for (x in 0..419) setPixel(x, y, if (matrix[x,y]) android.graphics.Color.BLACK else android.graphics.Color.WHITE)
            }.asImageBitmap()
        }
        Image(qr, "Pairing QR", Modifier.size(200.dp))
        Column {
            val ink = MaterialTheme.colorScheme.onSurface
            Text("Scan or enter $address", color = ink, fontSize = 19.sp)
            Text(protocol.code, fontSize = 38.sp, letterSpacing = 5.sp, color = ink)
            Text("Compare this fingerprint before pairing", color = ink)
            Text(lan.pin.chunked(32).joinToString("\n"), color = ink, fontSize = 15.sp)
            key(protocol.pending) {
                if (protocol.pending) Action("Approve this phone", true, true) { protocol.approve() }
                Action("Cancel", first = !protocol.pending) { protocol.cancel() }
            }
        }
    }
}

@Composable
private fun Playback(tv: MainActivity) {
    val player = tv.player
    var visible by remember { mutableStateOf(true) }
    var activity by remember { mutableIntStateOf(0) }
    var time by remember { mutableLongStateOf(0) }
    val playing = remember(tv.revision) { player.isPlaying }
    var options by remember { mutableStateOf(false) }
    BackHandler(options) { options = false }
    LaunchedEffect(playing, activity, options) {
        visible = true
        if (playing && !options) { delay(5200); visible = false }
    }
    LaunchedEffect(Unit) { while (true) { time = player.currentPosition; delay(500) } }
    val stage = remember { FocusRequester() }
    LaunchedEffect(visible) { if (!visible) stage.requestFocus() }
    Box(Modifier.fillMaxSize().background(Color.Black).onPreviewKeyEvent {
        if (it.type != KeyEventType.KeyDown) false else {
            activity++
            val hidden = !visible
            visible = true
            hidden && it.key in listOf(Key.DirectionUp, Key.DirectionDown, Key.DirectionLeft,
                Key.DirectionRight, Key.DirectionCenter, Key.Enter)
        }
    }.focusRequester(stage).focusable(!visible)) {
        AndroidView(factory = { PlayerView(it).apply { useController = false; this.player = player; isFocusable = false } },
            modifier = Modifier.fillMaxSize(), onRelease = { it.player = null })
        if (options) PlayerOptions(player) { options = false }
        else if (visible) Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth()
            .background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xf5101014))))
            .padding(horizontal = 48.dp, vertical = 34.dp)) {
            val state = tv.status().getString("state")
            Text(tv.title, fontSize = 30.sp, color = cream)
            Text(if (player.playerError != null) "Couldn’t play this video. Check the link, access and codec." else state, color = cream, fontSize = 18.sp)
            val duration = player.duration.coerceAtLeast(0)
            if (duration > 0) {
                LinearProgressIndicator(progress = { (time.toFloat() / duration).coerceIn(0f, 1f) }, modifier = Modifier.fillMaxWidth(), color = lavender)
                Text("${clock(time)}   /   ${clock(duration)}", color = cream)
            }
            Row {
                Action("Back") { tv.navigate("Home") }
                if (player.isCurrentMediaItemSeekable) Action("−10 s") { player.seekBack() }
                Action(if (playing) "Pause" else if (player.playerError != null) "Retry" else "Play", true, true) {
                    if (player.playerError != null) player.prepare()
                    if (player.playbackState == androidx.media3.common.Player.STATE_ENDED) player.seekTo(0)
                    if (player.playWhenReady && player.isPlaying) player.pause() else player.play()
                }
                if (player.isCurrentMediaItemSeekable) Action("+10 s") { player.seekForward() }
                Action("Options") { options = true }
            }
        }
    }
}

@Composable
private fun PlayerOptions(player: ExoPlayer, close: () -> Unit) {
    val scheme = MaterialTheme.colorScheme
    Column(Modifier.fillMaxSize().background(scheme.background.copy(alpha = .96f))
        .verticalScroll(rememberScrollState()).padding(42.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Action("Back to video", first = true, action = close)
        Text("Playback speed", color = scheme.onSurface, fontSize = 22.sp)
        Row {
            listOf(.75f, 1f, 1.25f, 1.5f, 2f).forEach { rate ->
                Action(if (rate == 1f) "Normal" else "$rate×", player.playbackParameters.speed == rate) {
                    player.setPlaybackSpeed(rate)
                    close()
                }
            }
        }
        listOf(C.TRACK_TYPE_AUDIO, C.TRACK_TYPE_TEXT).forEach { type ->
            Text(if (type == C.TRACK_TYPE_AUDIO) "Audio" else "Subtitles", color = scheme.onSurface, fontSize = 22.sp)
            val groups = player.currentTracks.groups.filter { it.type == type && it.isSupported }
            if (groups.isEmpty()) Text("No tracks available", color = scheme.onSurfaceVariant)
            else {
                if (type == C.TRACK_TYPE_TEXT) Action("Off") {
                    player.trackSelectionParameters = player.trackSelectionParameters.buildUpon().setTrackTypeDisabled(type, true).build()
                    close()
                }
                groups.forEachIndexed { index, group ->
                    for (i in 0 until group.length) {
                        if (!group.isTrackSupported(i)) continue
                        val format = group.getTrackFormat(i)
                        Action(format.label ?: format.language ?: "Track ${index + 1}.${i + 1}", group.isTrackSelected(i)) {
                            player.trackSelectionParameters = player.trackSelectionParameters.buildUpon()
                                .setTrackTypeDisabled(type, false)
                                .setOverrideForType(TrackSelectionOverride(group.mediaTrackGroup, i)).build()
                            close()
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Website(tv: MainActivity) {
    var view by remember { mutableStateOf<WebView?>(null) }
    var error by remember { mutableStateOf(false) }
    var fullscreen by remember { mutableStateOf<android.view.View?>(null) }
    var callback by remember { mutableStateOf<WebChromeClient.CustomViewCallback?>(null) }
    fun exitFullscreen() {
        val handler = callback
        fullscreen = null
        callback = null
        handler?.onCustomViewHidden()
    }
    BackHandler {
        if (fullscreen != null) exitFullscreen()
        else if (view?.canGoBack() == true) view?.goBack()
        else tv.navigate("Home")
    }
    DisposableEffect(Unit) { onDispose { exitFullscreen() } }
    Box(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
    Column(Modifier.fillMaxSize()) {
        Row {
            Action("Back", true, true) { tv.navigate("Home") }
            Text(if (error) "Page unavailable" else "Use website controls · ${Uri.parse(tv.web).host}", color = MaterialTheme.colorScheme.onSurface)
        }
        AndroidView(modifier = Modifier.fillMaxSize(), factory = { context ->
            WebView(context).apply {
                view = this
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                settings.setSupportMultipleWindows(false)
                webChromeClient = object : WebChromeClient() {
                    override fun onShowCustomView(custom: android.view.View, handler: CustomViewCallback) {
                        if (fullscreen != null) handler.onCustomViewHidden()
                        else {
                            fullscreen = custom
                            callback = handler
                        }
                    }
                    override fun onHideCustomView() { exitFullscreen() }
                }
                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) =
                        mediaUrl(request.url.toString(), true) == null || request.url.host != Uri.parse(tv.web).host
                    override fun onReceivedError(view: WebView, request: WebResourceRequest, err: WebResourceError) {
                        if (request.isForMainFrame) error = true
                    }
                }
                loadUrl(tv.web)
            }
        }, update = { it.visibility = if (fullscreen == null) android.view.View.VISIBLE else android.view.View.INVISIBLE },
            onRelease = { it.stopLoading(); it.destroy() })
    }
    fullscreen?.let { custom ->
        AndroidView(factory = { custom }, modifier = Modifier.fillMaxSize().background(Color.Black),
            update = { it.requestFocus() })
    }
    }
}
