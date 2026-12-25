# StreamBridge for Android

Use the native TV app with the Android companion. The TV runs Media3. The Expo companion includes a Kotlin LAN module, so use the standalone APK or a development build. Expo Go lacks this module. No StreamBridge account is required.

## Quick setup and QA on real Android devices

This is the recommended low-heat test setup: one Android TV/Google TV and one Android phone on the same trusted Wi-Fi. It does not require localhost, Metro, an emulator or a running backend. The TV and phone communicate directly over the LAN.

### 1. Install the two APKs

Enable **Developer options → USB debugging** on the phone and **Developer options → Network debugging/USB debugging** on the TV. Connect both to this Mac and accept the computer prompts. Then run:

```sh
cd "/Users/ramanjotsingh/Academic/Cool Projects/StreamBridge"
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$ANDROID_HOME/platform-tools:$JAVA_HOME/bin:$PATH"
adb devices -l
read "TV_SERIAL?Copy the TV serial: "
read "PHONE_SERIAL?Copy the phone serial: "
adb -s "$TV_SERIAL" install -r apps/tv/app/build/outputs/apk/debug/app-debug.apk
adb -s "$TV_SERIAL" shell am start -n com.streambridge.tv/.MainActivity
adb -s "$PHONE_SERIAL" install -r apps/mobile/android/app/build/outputs/apk/release/app-release.apk
adb -s "$PHONE_SERIAL" shell am start -n com.streambridge.mobile/.MainActivity
```

If `adb devices` shows `unauthorized`, unlock that device and accept the RSA prompt. If you do not want to use ADB, copy the two APKs to the devices and install them with the Android package installer; allow installation from that file manager when prompted.

### 2. Pair the phone with the TV

On the TV choose **Connect phone**. On the phone choose **Connect a TV**, select the discovered TV, then scan the TV QR code or enter its address and port. Compare the complete fingerprint, enter the six-digit code, and approve the request on the TV. A successful test shows the TV as connected in the phone’s Remote screen.

### 3. Run this QA pass

Mark each item pass/fail and note the device model and Android version:

1. TV Home, Library, Add, Settings, light/dark/system appearance, D-pad focus, Select and Back.
2. Phone Home, TV pairing, Remote, Library and Account/guest navigation.
3. Send an authorized HTTPS `.mp4`; verify TV playback, pause, resume, seek ±10 seconds and status updates on the phone.
4. Send an authorized `.m3u8`; repeat playback and seek checks.
5. Disconnect the phone while the direct stream is playing. Playback should continue on the TV.
6. Choose **From this phone**, select a video, verify TV playback, remote pause/seek and **Stop sharing this file**.
7. Choose **Add → Choose a TV file**. If the TV picker is unavailable, open the video in a file manager with **Open with StreamBridge**.
8. Try **Online player** with a trusted HTTPS page, fullscreen and Back. Website remote transport controls are not implemented.
9. Revoke the phone on TV, confirm commands stop, then pair again.

Expected live behavior: local playback, direct MP4/HLS playback, LAN pairing, remote controls, TV-file playback and phone-file serving. Simulated or unfinished behavior: account sign-in/sign-up, cloud sync, direct Google Drive OAuth/API integration, and website remote controls. Google Drive currently uses Android’s system document provider; iOS is intentionally not built.

For a visual-only Figma comparison, run the prototype command in the section below. Do not use the prototype as evidence that native playback, pairing or authentication works.

## Run the built apps on your Mac

The build paths below are local to this workspace. The TV requires Android TV 8 or later. The standalone phone APK targets ARM64 phones running Android 7 or later. Both APKs use development signing. Use them for local testing.

Enable USB or wireless debugging on your own devices, authorize this Mac and connect both devices to the same trusted Wi-Fi or Ethernet LAN. For wireless debugging, use the address and ports shown by Android. Run `adb pair IP:PAIR_PORT` if required and then `adb connect IP:DEBUG_PORT`. Type the pairing code at the prompt. This is separate from pairing inside StreamBridge.

```sh
cd "/Users/ramanjotsingh/Academic/Cool Projects/StreamBridge"
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH="$ANDROID_HOME/platform-tools:$JAVA_HOME/bin:$PATH"
adb devices -l
read "TV_SERIAL?TV serial from adb devices: "
read "PHONE_SERIAL?Phone serial from adb devices: "
adb -s "$TV_SERIAL" install -r apps/tv/app/build/outputs/apk/debug/app-debug.apk
adb -s "$TV_SERIAL" shell am start -n com.streambridge.tv/.MainActivity
adb -s "$PHONE_SERIAL" install -r apps/mobile/android/app/build/outputs/apk/release/app-release.apk
adb -s "$PHONE_SERIAL" shell am start -n com.streambridge.mobile/.MainActivity
```

The prompts use macOS zsh. Alternatively transfer the two APKs to their respective devices and open them with a package installer. The standalone APK includes JavaScript and assets. No Mac server is needed.

1. On the TV select **Connect phone**. On the phone choose **Connect a TV**. Select a discovered TV, scan the TV QR or enter its IPv4 address and port. Guest networks, client isolation, VPNs and blocked multicast can interfere. Manual connection still requires a reachable TCP port.
2. Compare the entire fingerprint to the TV, enter the six digits, then approve on TV. Approve only your request. Use **Manage phone** to revoke or pair again. Restarting or backgrounding the TV activity expires the session. Pair again if the TV address or port changes.
3. On the phone choose **Add a link** and enter an authorized direct HTTPS .mp4 or .m3u8 address. Query strings are preserved. The TV must be able to access the URL independently. It receives no browser cookies. Select **Send to TV**, then use **Remote**. If a URL expires, send a fresh one. Sessions retain links in memory. TV library playback offers resume for seekable media.
4. For TV files use **Add → Choose a TV file**. Some TVs lack a functional system picker. In a file manager, open the file with StreamBridge using a read-granted content URI. Decoder and audio support depend on the TV. Media3 targets 10–30 seconds and 48 MiB of buffer. Decoder resources and total RAM are separate.
5. For phone files select **From this phone**. Only the selected video is copied into phone cache. Allow enough space for it. Keep the phone awake with StreamBridge in front. **Stop sharing this file** cancels serving and requests TV cleanup. Closing the app abruptly may leave a temporary cache file. Playback can stall after suspension or network loss. Select the file again if this happens.
6. For **Google Drive**, install Drive, sign in there, open the system file picker from StreamBridge and choose Drive from its side menu. Android grants access to the selected document through the provider. Drive manages consent, tokens, refresh, download restrictions and quotas. The phone must finish a permitted download before sharing ranges. The TV receives only the selected bytes. No Google Cloud client ID or refresh token is used. On access or quota errors check Drive directly and retry after restoring access. Revoking Drive access cannot retract an existing local copy. Stop sharing separately. Direct in-app OAuth, Drive API browsing, preflight capability checks and Drive-specific error classification remain open.
7. **Online player** accepts an HTTPS page or a simple `<iframe src="https://example.org/embed/1"></iframe>` on the phone. The TV loads the URL only. The WebView allows JavaScript for the site, blocks file/content access and mixed content, and restricts navigation to the original host. Use trusted sites only. Website controls, fullscreen, codecs and authentication vary. No remote transport controls for websites. Back exits fullscreen first.

The guest account screens provide navigation only. Authentication and cloud synchronization are unavailable. Libraries are local to each app session. The Meridian image is decorative artwork from the supplied export. Its handoff describes generated original artwork. No separate redistribution license was found. The Figma web prototype contains fictional media and simulated behavior. For visual comparison only, run `npm run dev -- --host 127.0.0.1` from `figma-reference/exported` and open http://localhost:8443/#tv or #phone. Stop it with Control-C.

## Development and low-load checks

Use Node 22.18, JDK 17 and SDK 36 with Build Tools 34 and 36 and Android NDK 27.1.12297006. The SDK and Java paths above match this Mac. On a new Mac adjust the paths and use Android Studio SDK Manager to provision these packages. Use the provided Gradle wrappers. Run these commands from the project root after the environment setup above. Run one build at a time, only when required. No command below starts an emulator.

```sh
npm --prefix apps/mobile ci
npm --prefix apps/mobile run typecheck
node --experimental-strip-types --test apps/mobile/links.test.mjs
nice -n 12 apps/tv/gradlew -p apps/tv --no-parallel --max-workers=1 :app:assembleDebug :app:testDebugUnitTest :app:lintDebug
nice -n 12 apps/mobile/android/gradlew -p apps/mobile/android --no-parallel --max-workers=1 -PreactNativeArchitectures=arm64-v8a :app:assembleRelease
```

Run npm ci only after checkout or dependency changes. For phone development with an already connected Android phone, use the following instead of the standalone build. The native project contains SDK and NDK settings. Preserve those settings when regenerating native files.

```sh
nice -n 12 apps/mobile/android/gradlew -p apps/mobile/android --no-parallel --max-workers=1 -PreactNativeArchitectures=arm64-v8a :app:assembleDebug
adb -s "$PHONE_SERIAL" install -r apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk
adb -s "$PHONE_SERIAL" reverse tcp:8081 tcp:8081
cd apps/mobile
npx expo start --dev-client --localhost --max-workers 1
```

Open the installed development client and enter http://127.0.0.1:8081. Stop Metro with Control-C. Remove the forwarding rule with `adb -s "$PHONE_SERIAL" reverse --remove tcp:8081`. For this Mac, use physical devices where possible. Ask before starting an emulator and use at most one at a time.

## LAN protocol v1

The foreground TV advertises `_streambridge._tcp.` through NSD. The service name and address are discovery hints. The TV holds an EC private key in Android Keystore and uses a self-signed certificate. The phone pins the SHA-256 fingerprint of the leaf certificate. Manual discovery probes the certificate before sending data. The QR contains `streambridge://pair/IPv4:port/fingerprint`. Compare the fingerprint out of band. A successful TLS connection alone does not confirm the intended TV.

POST JSON to `https://HOST:PORT/v1` with integer `v` equal to 1, string `op` and the fields below. Send Content-Length. HTTP rejects wrong paths, methods, chunked requests and bodies outside 1–360000 bytes. The protocol additionally caps ordinary messages at 16384 characters. Clients bound replies to 16384 bytes and use six-second request timeouts. Never log request bodies, URLs, tickets, codes, file contents or tokens.

- `pair` takes the displayed `code` and returns a random single-use `ticket`. The TV opens a two-minute window with up to five incorrect attempts. `confirm` takes the ticket and returns `pending` until TV approval, then a random 256-bit `token`. One phone at a time. The TV keeps the session in RAM. The phone stores address, pin and token in Expo SecureStore.
- `status` requires the token and returns state, title, position and duration in milliseconds, seekable and next. Poll every second while active and retry after three seconds on disconnect. All mutations require token and integer `seq` matching next. A stale sequence is rejected. Refresh status after an uncertain response. TLS protects the channel, and a stolen bearer token would allow control until revocation.
- `load` and `web` take `url`. `play`, `pause`, `seek` with integer `ms`, and `revoke` use the same envelope. Acknowledgement means accepted. Use status to observe playback or errors. Direct playback continues independently of the phone. Forgetting a disconnected phone locally does not revoke access on TV.
- `file` announces an opaque id and size. A Media3 data source publishes file, offset and count through status. The companion reads the specified range from the one selected file and sends `chunk` with id, offset and base64 data over pinned TLS. The TV checks the matching outstanding range and length, up to 256 KiB, with a 15-second read timeout. No inbound phone listener is needed. `stopFile` takes the id. Changing source, revocation or ending the session cancels outstanding reads. Repeated handshakes, base64 and polling limit high-bitrate performance.
- Protocol errors have an `error` field such as denied, expired, code, sequence, url, unavailable or range. Use the TV to revoke and re-pair after denial. A failed media load can still follow a successful command.

## Physical-device checklist

- Test Home, Library, Add, Settings, appearance persistence, focus, keyboard, D-pad select, hidden controls and Back.
- Try discovery, QR and manual pairing. Reject a mismatched fingerprint, wrong or expired code and unapproved request. Disconnect Wi-Fi, reconnect, revoke and confirm the previous phone loses control.
- Send your own MP4 and HLS links. Cross-check elapsed time, pause, resume, ±10 seconds, audio, subtitles and speed. Disconnect the phone during a direct stream.
- Test a TV file and a phone video larger than the playback buffer. Seek beyond 2 GiB, background and lock the phone, restore it, then stop sharing. Verify that playback stops and the cache is released.
- In Drive test an allowed download, disabled download, access revocation, quota limits and provider reauthentication. Try a supported web player, fullscreen, Back and a blocked site.
- Test poor Wi-Fi, expired URLs and unsupported codecs. Confirm error recovery and return to guest playback.
