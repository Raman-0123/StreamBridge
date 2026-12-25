import React, { useEffect, useRef, useState } from 'react'
import { AppState, BackHandler, ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, useColorScheme, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import * as Picker from 'expo-document-picker'
import * as Files from 'expo-file-system'
import * as Store from 'expo-secure-store'
import { addressOf, videoLink } from './links'
import { Device, Session, Status, Target, exchange, lan, persist, restore, send } from './transport'

const tabs = ['Home', 'Remote', 'Library', 'Settings'] as const
const icons = ['home-outline', 'game-controller-outline', 'albums-outline', 'settings-outline'] as const
const modes = ['System', 'Light', 'Dark'] as const
type Mode = typeof modes[number]
type Icon = React.ComponentProps<typeof Ionicons>['name']
const time = (ms: number) => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0')

export default function App() {
  return <SafeAreaProvider><Companion /></SafeAreaProvider>
}

function Companion() {
  const scheme = useColorScheme()
  const [mode, setMode] = useState<Mode>('Dark')
  const dark = mode === 'Dark' || mode === 'System' && scheme !== 'light'
  const colors = dark
    ? { bg: '#121315', panel: '#1a1b1e', raised: '#25262a', ink: '#f4f1ec', quiet: '#afafb4', accent: '#c5b4ec', on: '#232226', error: '#ffac9e' }
    : { bg: '#f7f4ee', panel: '#efeae2', raised: '#e7e0d7', ink: '#232226', quiet: '#57545b', accent: '#604686', on: '#fff', error: '#9a3027' }
  const [page, setPage] = useState('Home')
  const [devices, setDevices] = useState<Device[]>([])
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<Status | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [address, setAddress] = useState('')
  const [code, setCode] = useState('')
  const [ticket, setTicket] = useState('')
  const [notice, setNotice] = useState('')
  const [link, setLink] = useState('')
  const [web, setWeb] = useState(false)
  const [library, setLibrary] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [camera, requestCamera] = useCameraPermissions()
  const scanning = useRef(false)
  const [active, setActive] = useState(true)
  const [file, setFile] = useState<{ uri: string; id: string; size: number } | null>(null)
  const go = (screen: string) => {
    setNotice('')
    setPage(screen)
    setTicket('')
    setCode('')
    scanning.current = false
  }

  useEffect(() => {
    restore().then(setSession).catch(() => setNotice('Could not read saved connection.'))
    Store.getItemAsync('appearance').then(value => {
      if (modes.includes(value as Mode)) setMode(value as Mode)
    })
    const app = AppState.addEventListener('change', state => setActive(state === 'active'))
    return () => app.remove()
  }, [])
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'Home') return false
      go('Home')
      return true
    })
    return () => back.remove()
  }, [page])
  useEffect(() => {
    if (!active) {
      lan.stop()
      return
    }
    setDevices([])
    const events = lan.addListener('device', d => setDevices(old => [...old.filter(x => x.address !== d.address), d]))
    try { lan.discover() } catch { setNotice('Discovery unavailable. Enter the TV address.') }
    return () => { events.remove(); lan.stop() }
  }, [active])
  useEffect(() => {
    setStatus(null)
    if (!session || !active) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    async function poll() {
      const reply = await exchange(session!, 'status', { token: session!.token })
      if (stopped) return
      setStatus(reply.next ? reply as Status : null)
      if (reply.error === 'denied') {
        setSession(null)
        await persist(null)
        setNotice('Access expired. Pair again on your TV.')
        return
      }
      timer = setTimeout(poll, reply.next ? 1000 : 3000)
    }
    poll()
    return () => { stopped = true; clearTimeout(timer) }
  }, [session, active])
  useEffect(() => {
    if (!file || !session) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    async function transfer() {
      if (stopped || !session || !file) return
      const reply = await exchange(session, 'status', { token: session.token })
      if (stopped) return
      if (reply.error === 'offline') {
        timer = setTimeout(start, 1000)
        return
      }
      if (reply.file !== file.id || reply.state === 'Finished' || reply.state === 'Playback failed') {
        setFile(null)
        return
      }
      const { offset, count, next } = reply
      if (offset === undefined || !count) {
        timer = setTimeout(start, 100)
        return
      }
      if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(count) || offset < 0 ||
          count < 1 || count > 262144 || offset + count > file.size) {
        setFile(null)
        return
      }
      const data = Platform.OS === 'android'
        ? await lan.readRange(file.uri, offset, count)
        : await Files.readAsStringAsync(file.uri, {
            encoding: Files.EncodingType.Base64, position: offset, length: count
          })
      if (stopped) return
      const result = await send(session, 'chunk', { id: file.id, offset, data }, next)
      if (result.error === 'denied') { setFile(null); return }
      if (!stopped) timer = setTimeout(start, 0)
    }
    const start = () => transfer().catch(() => {
      if (!stopped) { setFile(null); setNotice('File unavailable. Choose the video again.') }
    })
    start()
    return () => {
      stopped = true
      clearTimeout(timer)
      void send(session, 'stopFile', { id: file.id })
      void Files.deleteAsync(file.uri, { idempotent: true }).catch(() => {})
    }
  }, [file, session])
  useEffect(() => {
    if (!ticket || !target) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    async function confirm() {
      const reply = await exchange(target!, 'confirm', { ticket })
      if (stopped) return
      if (reply.pending) timer = setTimeout(confirm, 1200)
      else if (reply.token) {
        const paired = { ...target!, token: reply.token }
        setSession(paired)
        go('Home')
        await persist(paired).catch(() => setNotice('Connected for this session only.'))
      } else {
        setTicket('')
        setNotice('Pairing expired or interrupted. Get a new code on the TV.')
      }
    }
    confirm()
    return () => { stopped = true; clearTimeout(timer) }
  }, [ticket, target])

  async function select(value: string, fingerprint?: string) {
    const host = addressOf(value)
    if (!host) { setNotice('Enter the IPv4 address and port shown on the TV.'); return }
    setBusy(true)
    const pin = fingerprint || await lan.request(host, '', '')
    setBusy(false)
    if (!/^[a-f0-9]{64}$/.test(pin)) { setNotice('TV unreachable. Check Wi-Fi and local network permissions.'); return }
    setTarget({ address: host, pin })
    go('Pair phone')
  }

  async function pair() {
    if (!target || !/^\d{6}$/.test(code)) { setNotice('Enter the six digits on your TV.'); return }
    setBusy(true)
    const result = await exchange(target, 'pair', { code })
    setBusy(false)
    if (result.ticket) { setTicket(result.ticket); setNotice('') }
    else setNotice('Check the code and fingerprint, or request a new code on the TV.')
  }

  async function command(op: string, data: object = {}) {
    if (!session || !status) { go('Connect a TV'); return }
    setBusy(true)
    const result = await send(session, op, data)
    setBusy(false)
    if (!result.ok) { setNotice('TV unavailable or command rejected. Check the TV and try again.'); return }
    if (op === 'revoke') {
      setSession(null)
      await persist(null)
      go('Home')
    } else if (op === 'load' || op === 'web') {
      if (op === 'load' && 'url' in data && typeof data.url === 'string') {
        const saved = data.url
        setLibrary(old => [saved, ...old.filter(x => x !== saved)])
      }
      setLink('')
      go('Remote')
    }
  }

  const text = (value: string, size = 16, quiet = false) =>
    <Text style={{ color: quiet ? colors.quiet : colors.ink, fontSize: size, fontWeight: size > 18 ? '600' : '400', lineHeight: size * 1.35, letterSpacing: size > 18 ? -0.7 : 0 }}>{value}</Text>
  const button = (label: string, action: () => void, icon?: Icon, primary = false) =>
    <Pressable key={label} accessibilityRole="button" disabled={busy} onPress={action}
      style={({ pressed }) => ({ minHeight: 52, padding: 14, backgroundColor: primary ? colors.accent : colors.panel, borderRadius: 13, flexDirection: 'row', gap: 12, alignItems: 'center', opacity: pressed || busy ? 0.65 : 1 })}>
      {icon && <Ionicons name={icon} size={21} color={primary ? colors.on : colors.accent} />}
      <Text style={{ color: primary ? colors.on : colors.ink, fontSize: 16, fontWeight: '600', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  const input = (value: string, change: (s: string) => void, placeholder: string, numeric = false) =>
    <TextInput value={value} onChangeText={change} placeholder={placeholder} placeholderTextColor={colors.quiet}
      autoCapitalize="none" autoCorrect={false} keyboardType={numeric ? 'number-pad' : 'default'}
      style={{ color: colors.ink, backgroundColor: colors.raised, padding: 16, borderRadius: 12, fontSize: 17 }} />
  const connected = button(status ? 'Connected · ' + session?.address : session ? 'Disconnected · Reconnecting…' : 'Connect a TV', () => go('Connect a TV'), 'tv-outline')
  const add = () => { setWeb(false); go('Add a link') }
  const row = { flexDirection: 'row', alignItems: 'center', gap: 10 } as const

  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 14 }}>
        <View style={row}>
          <Ionicons name="play" size={23} color={colors.accent} />
          <View style={{ flex: 1 }}>{text('StreamBridge', 21)}</View>
          {button('Guest', () => go('Account'), 'person-outline')}
        </View>
        {page !== 'Home' && text(page, 32)}
        {!!notice && <Text accessibilityRole="alert" style={{ color: colors.error, fontSize: 16 }}>{notice}</Text>}
        {page === 'Home' && <>
          {connected}
          {devices.length > 0 && <View style={{ gap: 8 }}>
            {text('Nearby TVs', 20)}
            {devices.map(d => button(d.name + ' · ' + d.address, () => {
              setAddress(d.address)
              go('Connect a TV')
            }, 'tv-outline', true))}
          </View>}
          <ImageBackground source={require('./assets/meridian-ridge.jpg')} imageStyle={{ borderRadius: 18 }}>
            <LinearGradient colors={['transparent', '#101014ed']} style={{ padding: 22, paddingTop: 95, borderRadius: 18 }}>
              <Text style={{ color: '#f4f1ec', fontWeight: '600', fontSize: 30, letterSpacing: -1 }}>Your videos, on your TV.</Text>
            </LinearGradient>
          </ImageBackground>
          {text('Add a video', 23)}
          {button('Add a link', add, 'link-outline', true)}
          {button('Google Drive', () => go('Google Drive'), 'cloud-outline')}
          {button('From this phone', () => go('From this phone'), 'folder-outline')}
          {button('Your library', () => go('Library'), 'albums-outline')}
        </>}
        {page === 'Connect a TV' && <>
          {text('Open Connect phone on the TV. Keep both devices on the same Wi-Fi.', 16, true)}
          {devices.map(d => button(d.name + ' · ' + d.address, () => select(d.address), 'tv-outline'))}
          {button('Scan QR code', async () => {
            if (camera?.granted || (await requestCamera()).granted) go('Scan QR code')
            else setNotice('Allow camera access or use the TV address.')
          }, 'qr-code-outline', true)}
          {input(address, setAddress, 'TV address and port')}
          {button('Connect manually', () => select(address))}
          {text('Guest Wi-Fi, VPNs and router isolation may block access.', 15, true)}
          {session && button('Revoke access', () => command('revoke'))}
          {session && !status && button('Forget saved connection', async () => { await persist(null); setSession(null) })}
        </>}
        {page === 'Scan QR code' && <CameraView style={{ height: 320 }} barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => {
            const match = /^streambridge:\/\/pair\/([^/]+)\/([a-f0-9]{64})$/.exec(data)
            if (!match || scanning.current) return
            scanning.current = true
            select(match[1], match[2])
          }} />}
        {page === 'Pair phone' && target && <>
          {text(target.address, 20)}
          {text('Check that the entire fingerprint matches the TV before entering the code.', 16, true)}
          {text(target.pin.match(/.{8}/g)?.join(' ') || '', 17)}
          {ticket ? text('Approve this phone on the TV.', 20) : <>
            {input(code, setCode, 'Six-digit code', true)}
            {button('Request pairing', pair, 'lock-closed-outline', true)}
          </>}
        </>}
        {page === 'Add a link' && <>
          {connected}
          <View style={row}>
            {button('Direct video', () => setWeb(false), undefined, !web)}
            {button('Online player', () => setWeb(true), undefined, web)}
          </View>
          {text(web ? 'Paste an authorized HTTPS page or a simple iframe with a src. Use the website controls on TV.' : 'Paste an authorized HTTPS MP4 or HLS (.m3u8) link.', 16, true)}
          {input(link, setLink, 'https://…')}
          {button('Send to TV', () => {
            const url = videoLink(link, web)
            if (!url) setNotice('Check the address and selected source type.')
            else command(web ? 'web' : 'load', { url })
          }, 'play', true)}
        </>}
        {page === 'Remote' && <>
          {connected}
          {status && <>
            {text(status.title || 'TV', 24)}
            {text(status.state)}
            {status.duration > 0 && <>
              <View style={{ height: 6, backgroundColor: colors.raised, borderRadius: 4 }}>
                <View style={{ height: 6, backgroundColor: colors.accent, width: Math.min(100, status.position * 100 / status.duration) + '%' as `${number}%` }} />
              </View>
              {text(time(status.position) + '  /  ' + time(status.duration), 15, true)}
            </>}
            {['Paused', 'Playing', 'Finished', 'Buffering'].includes(status.state) && <View style={row}>
              {status.seekable && button('−10 s', () => command('seek', { ms: Math.max(0, status.position - 10000) }))}
              {button(status.state === 'Playing' ? 'Pause' : 'Play', () => command(status.state === 'Playing' ? 'pause' : 'play'), status.state === 'Playing' ? 'pause' : 'play', true)}
              {status.seekable && button('+10 s', () => command('seek', { ms: status.position + 10000 }))}
            </View>}
          </>}
          {button('Add a link', add, 'link-outline')}
        </>}
        {page === 'Library' && <>
          {text('Videos sent this session', 18, true)}
          {library.map((url, i) => button('Video ' + (i + 1) + ' · ' + url.split('/')[2], () => command('load', { url }), 'play'))}
          {button('Add a link', add, 'link-outline', true)}
        </>}
        {page === 'Settings' && <>
          {text('Appearance', 21)}
          {modes.map(m => button(m, () => { setMode(m); Store.setItemAsync('appearance', m) }, m === mode ? 'checkmark' : undefined, mode === m))}
          {button('Account · Guest', () => go('Account'), 'person-outline')}
          {connected}
        </>}
        {page === 'Account' && <>
          {text('Watch your own videos without an account.')}
          {button('Continue as guest', () => go('Home'), undefined, true)}
          {button('Sign in', () => go('Sign in'))}
          {button('Sign up', () => go('Sign up'))}
        </>}
        {['Sign in', 'Sign up'].includes(page) && text('Account services are unavailable. Continue as a guest.', 16, true)}
        {['Google Drive', 'From this phone'].includes(page) && <>
          {connected}
          {page === 'Google Drive' && text('Sign into Google Drive on this phone. In the file picker, open the side menu and choose Drive. Select a video you can download.')}
          {text('A temporary copy is stored on this phone. Keep StreamBridge open while watching.')}
          {button('Choose video', async () => {
            if (!session || !status) { go('Connect a TV'); return }
            setBusy(true)
            try {
              const result = await Picker.getDocumentAsync({ type: 'video/*', copyToCacheDirectory: true })
              if (result.canceled) return
              const uri = result.assets[0].uri
              const info = await Files.getInfoAsync(uri)
              const id = Date.now().toString()
              if (!info.exists || !info.size || !uri.startsWith(Files.cacheDirectory || 'file://invalid/')) throw Error()
              const response = await send(session, 'file', { id, size: info.size })
              if (!response.ok) {
                await Files.deleteAsync(uri, { idempotent: true })
                throw Error()
              }
              setFile({ uri, id, size: info.size })
              go('Remote')
            } catch { setNotice('Could not open the video. Check download permission and TV connection.') }
            finally { setBusy(false) }
          }, 'folder-outline')}
        </>}
        {file && button('Stop sharing this file', () => setFile(null), 'stop-outline')}
      </ScrollView>
    </KeyboardAvoidingView>
    <View style={{ ...row, justifyContent: 'space-around', backgroundColor: colors.panel, paddingVertical: 10 }}>
      {tabs.map((tab, i) => <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: page === tab }} onPress={() => go(tab)}
        style={{ minHeight: 48, minWidth: 64, alignItems: 'center', gap: 4 }}>
        <Ionicons name={icons[i]} size={23} color={page === tab ? colors.accent : colors.quiet} />
        <Text style={{ fontSize: 13, color: page === tab ? colors.accent : colors.quiet }}>{tab}</Text>
      </Pressable>)}
    </View>
  </SafeAreaView>
}
