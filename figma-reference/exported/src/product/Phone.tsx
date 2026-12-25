import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Folder, Gamepad2, HardDrive, House, Library as LibraryIcon, Link2, LoaderCircle, Monitor, Pause, Play, RotateCcw, RotateCw, ScanLine, Settings, Volume2 } from 'lucide-react';
import { Art, Button, Dialog, Empty, field, FilePicker, Library, Line, LinkForm, Notice, Seek, SettingsPanel, Title, TV_DEVICES } from './ui';
import { origins, type Product } from './model';
import { accountPhoneScreens, PhoneAccount } from './Account';
import { trackSupport } from './Player';
import type { MediaItem, TvDevice } from '../data/mockData';
import type { PhoneScreenId } from '../types/appState';

const quick = [
  {title:'Add a link', hint:'Paste a video link', Icon:Link2, to:'play-link'},
  {title:'Google Drive', hint:'Browse cloud videos', Icon:HardDrive, to:'drive'},
  {title:'From this phone', hint:'Choose a video file', Icon:Folder, to:'phone-files'},
  {title:'Your library', hint:'Find your videos', Icon:LibraryIcon, to:'library'},
] as const;
const tabs = [{label:'Home',id:'home',Icon:House},{label:'Remote',id:'remote',Icon:Gamepad2},{label:'Library',id:'library',Icon:LibraryIcon},{label:'Settings',id:'settings',Icon:Settings}] as const;

function Connected({app}: {app: Product}) {
  return <button onClick={() => {app.setPairConfirmed(false);app.phoneGo('discover');}} className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-panel p-3.5 text-left hover:bg-raised"><Monitor className="ml-1 size-5 text-accent"/><span className="min-w-0 flex-1"><span className="block truncate text-base font-semibold">{app.device?.name || 'Connect a TV'}</span><span className="mt-0.5 flex items-center gap-2 text-sm text-quiet">{app.device && <span className="size-2 rounded-full bg-good"/>}{app.device ? 'Connected' : 'Find your TV on Wi-Fi'}</span></span><ChevronRight className="size-5 text-quiet"/></button>;
}

function Remote({app, toTv, connect}: {app: Product; toTv: () => void; connect: () => void}) {
  const [nav, setNav] = useState(0);
  const [tracks, setTracks] = useState(false);
  const [remoteStatus, setRemoteStatus] = useState('');
  const item = app.current;
  const playingOnScreen = app.tv === 'player' || app.tv === 'embedded-player';
  const native = playingOnScreen && item?.playerType === 'native';
  const canSeek = native && app.phase === 'ready';
  const audio = native && trackSupport(item, 'audio');
  const subs = native && trackSupport(item, 'subtitles');
  const stopAndGo = (page: 'home'|'library'|'sources'|'settings'|'details') => {app.setPlaying(false);app.setPlayerMenu(null);app.tvGo(page);};
  const targets = playingOnScreen ? [
    {label:'TV screen', action:toTv},
    ...(audio ? [{label:'Audio',action:() => {app.setPlayerMenu('audio');toTv();}}] : []),
    ...(subs ? [{label:'Subtitles',action:() => {app.setPlayerMenu('subtitles');toTv();}}] : []),
    {label:'Playback options',action:() => {app.setPlayerMenu('settings');toTv();}},
  ] : [
    {label:'Home',action:() => stopAndGo('home')}, {label:'Library',action:() => stopAndGo('library')},
    {label:'Add a video',action:() => stopAndGo('sources')}, {label:'Settings',action:() => stopAndGo('settings')},
  ];
  const chosen = targets[nav % targets.length];
  const up = () => setNav(i => (i - 1 + targets.length) % targets.length);
  const down = () => setNav(i => (i + 1) % targets.length);
  const status = !native ? (app.phase === 'starting' ? 'Opening online player…' : 'Online player') : ({starting:'Starting…',buffering:'Buffering…',finished:'Finished',expired:'Link expired',error:'Couldn’t play',ready:app.playing ? 'Playing' : 'Paused'}[app.phase]);
  return <><Title title="TV remote"/>{!app.device ? <Empty title="Your TV is disconnected" text="Reconnect to a TV on the same Wi-Fi to use the remote."><Button onClick={connect}>Reconnect TV</Button></Empty> : <div className="space-y-4">
    <Connected app={app}/>
    <div className="rounded-xl bg-panel p-4">
      {playingOnScreen && item ? <><div className="flex items-center gap-3"><Art src={item.image} className="h-14 w-20 shrink-0 rounded-md"/><div className="min-w-0 flex-1"><p role="status" className="text-sm text-quiet">{status} · Preview</p><p className="break-words text-base font-semibold">{item.title}</p></div></div>
      {canSeek && <><Seek app={app}/><div className="mt-3 flex flex-wrap justify-center gap-2">
        <Button variant="secondary" aria-label="Rewind 10 seconds" onClick={() => app.seek(app.time - 10)}><RotateCcw/>10</Button>
        <Button className="min-w-24" onClick={() => app.setPlaying(!app.playing)}>{app.playing ? <Pause/> : <Play/>}{app.playing ? 'Pause' : 'Play'}</Button>
        <Button variant="secondary" aria-label="Forward 10 seconds" onClick={() => app.seek(app.time + 10)}><RotateCw/>10</Button>
      </div></>}
      {native && app.phase === 'finished' && <Button className="mt-3" onClick={app.replay}><RotateCcw/> Watch again</Button>}
      {native && app.phase === 'error' && <Button className="mt-3" onClick={app.retryPlayback}>Try again</Button>}
      </> : <><p className="text-base font-semibold">Nothing playing</p><p className="text-sm text-quiet">Choose a video or navigate your TV below.</p></>}
    </div>
    {playingOnScreen && !native && <Notice>Use the website’s controls on your TV. Some remote actions aren’t available.</Notice>}
    <div className="mx-auto grid max-w-[350px] grid-cols-[44px_1fr_44px] items-center gap-2">
      <Button variant="secondary" className="size-11 px-0" aria-label="TV Back" onClick={() => {if (app.playerMenu) app.setPlayerMenu(null); else stopAndGo(playingOnScreen ? 'details' : 'home');setRemoteStatus('Back on TV');}}><ArrowLeft/></Button>
      <div className="relative mx-auto aspect-square w-full max-w-[218px] rounded-full bg-raised shadow-[inset_0_1px_0_#ffffff12]">
        <Button variant="quiet" className="absolute left-1/2 top-1 size-11 -translate-x-1/2 px-0" aria-label="Up" onClick={up}><ChevronUp/></Button>
        <Button variant="quiet" className="absolute bottom-1 left-1/2 size-11 -translate-x-1/2 px-0" aria-label="Down" onClick={down}><ChevronDown/></Button>
        <Button variant="quiet" className="absolute left-1 top-1/2 size-11 -translate-y-1/2 px-0" aria-label="Left" onClick={up}><ChevronLeft/></Button>
        <Button variant="quiet" className="absolute right-1 top-1/2 size-11 -translate-y-1/2 px-0" aria-label="Right" onClick={down}><ChevronRight/></Button>
        <Button variant="primary" className="absolute left-1/2 top-1/2 size-[68px] -translate-1/2 rounded-full px-0" onClick={() => {
          chosen.action();setRemoteStatus(`${chosen.label} selected`);
        }}>Select</Button>
      </div>
      <Button variant="secondary" className="size-11 px-0" aria-label="TV Home" onClick={() => {stopAndGo('home');setNav(0);setRemoteStatus('Home opened on TV');}}><House/></Button>
    </div>
    <div className="text-center text-sm text-quiet" aria-live="polite">Selected: <strong className="text-ink">{chosen.label}</strong></div>
    {remoteStatus && <span className="sr-only" role="status">{remoteStatus}</span>}
    <div className="flex flex-wrap gap-2">{(audio || subs) && <Button variant="secondary" onClick={() => setTracks(true)}>{audio && subs ? 'Audio and subtitles' : audio ? 'Audio' : 'Subtitles'}</Button>}<Button variant="quiet" onClick={app.disconnect}>Disconnect TV</Button></div>
    {app.device.supportsVolume && <label className="flex min-h-11 items-center gap-3 rounded-xl bg-panel px-3 text-sm font-medium"><Volume2 className="size-5" aria-hidden/><span className="sr-only">TV volume</span><input type="range" value={app.volume} onChange={e => app.setVolume(Number(e.target.value))} className="min-h-11 min-w-0 flex-1 cursor-pointer accent-current"/><span className="w-10 text-right tabular-nums">{app.volume}%</span></label>}
    {tracks && item && (audio || subs) && <Dialog title="Audio and subtitles" close={() => setTracks(false)}>{audio && <label className="mb-3 block text-sm font-semibold">Audio<select className={field} value={app.audio} onChange={e => app.setAudio(e.target.value)}>{item.audioTracks.map(x => <option key={x}>{x}</option>)}</select></label>}{subs && <label className="block text-sm font-semibold">Subtitles<select className={field} value={app.subtitles} onChange={e => app.setSubtitles(e.target.value)}>{item.subtitleTracks.map(x => <option key={x}>{x}</option>)}</select></label>}</Dialog>}
  </div>}</>;
}
function Pairing({app, back, next}: {app: Product; back: () => void; next: () => void}) {
  const [status, setStatus] = useState<'ready'|'loading'|'none'>('ready');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [camera, setCamera] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const find = () => {setStatus('loading'); timer.current = window.setTimeout(() => setStatus('ready'), 650);};
  const confirm = (tv: TvDevice) => app.setPending(tv);
  return <>
    {app.phone === 'discover' && (app.pairConfirmed && app.device ? <><Title title="Connected" back={back}/><div className="rounded-xl bg-panel p-6"><Check className="mb-3 size-7 text-good"/><h2 className="text-xl font-semibold">{app.device.name}</h2><p className="mb-4 mt-1 text-sm text-quiet">You’re ready to send a video or use the remote.</p><Button onClick={next}>Continue <ArrowRight/></Button></div></> : <>
      <Title title="Find your TV" subtitle="Make sure your phone and TV are on the same Wi-Fi." back={back}/>
      {status === 'loading' ? <Notice><LoaderCircle className="mr-2 inline size-4 animate-spin"/> Looking for TVs…</Notice> : status === 'none' ? <Empty title="We couldn’t find your TV" text="Check that both devices are on the same Wi-Fi. Guest Wi-Fi may keep devices apart."><Button onClick={find}>Try again</Button></Empty> : <><p className="mb-2 text-sm font-semibold text-quiet">Available in this preview</p>{TV_DEVICES.filter(x => x.status !== 'offline').map(tv => <Line key={tv.id} icon={<Monitor/>} title={tv.name} detail={app.device?.id === tv.id ? 'Connected' : 'Available'} action={() => confirm(tv)}/>)}</>}
      <div className="mt-5 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={() => app.phoneGo('scan-qr')}><ScanLine/> Scan the code</Button><Button variant="secondary" onClick={() => app.phoneGo('manual-pair')}>Enter code</Button></div>
      <div className="mt-3 flex flex-wrap gap-2"><Button variant="quiet" onClick={find}>Search again</Button><Button variant="quiet" onClick={() => setStatus('none')}>Can’t find your TV?</Button></div>
      {app.device && <Button className="mt-3" variant="quiet" onClick={app.disconnect}>Disconnect {app.device.name}</Button>}
    </>)}
    {app.phone === 'scan-qr' && <><Title title="Scan the code" subtitle="Find the code on your TV under Connect phone." back={() => app.phoneGo('discover')}/>
      {camera ? <Empty title="Camera access is off" text="You can still connect by entering the code on your TV."/> : <div className="flex aspect-square max-h-[280px] flex-col items-center justify-center rounded-xl bg-[#242327] text-[#f6f1ec]"><ScanLine className="size-24 text-[#c7b7e8]" strokeWidth={1}/><p className="mt-4 text-sm">Camera preview · no camera access</p></div>}
      <div className="mt-4 flex flex-wrap gap-2">{!camera && <Button onClick={() => confirm(TV_DEVICES[0])}><Camera/> Use sample code</Button>}<Button variant="secondary" onClick={() => app.phoneGo('manual-pair')}>Enter code instead</Button>{!camera && <Button variant="quiet" onClick={() => setCamera(true)}>Camera not available?</Button>}</div>
    </>}
    {app.phone === 'manual-pair' && <><Title title="Enter your TV’s code" subtitle="On your TV, open Connect phone to find the code." back={() => app.phoneGo('discover')}/><form className="space-y-4" onSubmit={e => {
      e.preventDefault();const match = TV_DEVICES.find(x => x.pairingCode.toUpperCase() === code.trim().toUpperCase() && x.status !== 'offline');
      if (match) {setError('');confirm(match);} else setError('That code didn’t match. Check the code on your TV and try again.');
    }}><label className="block space-y-2 text-sm font-semibold">Connection code<input className={field} placeholder="SB-4829" aria-invalid={!!error} value={code} onChange={e => {setCode(e.target.value.toUpperCase());setError('');}}/></label>{error && <Notice error>{error}</Notice>}<Button type="submit">Connect</Button></form></>}
    {app.pending && <Dialog title={`Connect to ${app.pending.name}?`} close={() => app.setPending(null)}><p className="mb-4 text-sm text-quiet">This connects the TV and phone views in this preview.</p><Button onClick={() => {if (app.pending) app.pair(app.pending);}}>Confirm connection</Button></Dialog>}
  </>;
}
export default function Phone({app, onDocs, toTv}: {app: Product; onDocs: () => void; toTv: () => void}) {
  const [returnTo, setReturnTo] = useState<PhoneScreenId>('remote');
  const [selected, select] = useState<MediaItem | null>(null);
  const connect = () => {setReturnTo(app.phone);app.setPairConfirmed(false);app.phoneGo('discover');};
  const open = (item: MediaItem) => select(item);
  return <main className="mx-auto flex min-h-[calc(100svh-68px)] w-full max-w-[570px] flex-col border-rule bg-canvas sm:border-x">
    <div className="flex-1 px-5 pb-7 pt-7 sm:px-8 sm:pt-9">
      {app.phone === 'home' && <>
        <div className="mb-5"><p className="mb-1 text-sm font-semibold text-accent">Your personal library</p><h1 className="text-[clamp(2.3rem,6vw,3.75rem)] font-semibold leading-none tracking-[-.066em]">Ready to watch?</h1><p className="mt-3 text-base text-quiet">Pick a video and send it to your TV.</p></div>
        <Connected app={app}/>
        <div className="my-6 grid grid-cols-2 gap-2.5">{quick.map(({title,hint,Icon,to}) => <button key={to} onClick={() => app.phoneGo(to)} className="min-h-[106px] cursor-pointer rounded-xl bg-panel p-3.5 text-left hover:bg-raised"><Icon className="mb-2 size-5 text-accent"/><span className="block text-base font-semibold">{title}</span><span className="mt-0.5 block text-sm text-quiet">{hint}</span></button>)}</div>
        <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-semibold tracking-tight">Continue watching</h2><Button variant="quiet" onClick={() => app.phoneGo('library')} className="shrink-0">See all</Button></div>
        {app.library.some(m => app.history[m.id] > 0 && app.history[m.id] < m.durationSec) ? app.library.filter(m => app.history[m.id] > 0 && app.history[m.id] < m.durationSec).slice(0,2).map(m => <Line key={m.id} icon={<Play/>} title={m.title} detail={`${origins[m.sourceKind]} · ${Math.ceil((m.durationSec-app.history[m.id])/60)} min left`} action={() => open(m)} end={<Art src={m.image} className="h-11 w-[68px] rounded-md"/>}/>) : <p className="py-3 text-sm text-quiet">Videos you start will appear here so you can pick up where you left off.</p>}
      </>}
      {accountPhoneScreens.includes(app.phone) && <PhoneAccount app={app} toTv={toTv}/>}
      {['discover','scan-qr','manual-pair'].includes(app.phone) && <Pairing app={app} back={() => app.phoneGo('home')} next={() => {app.setPairConfirmed(false);app.phoneGo(returnTo);}}/>}
      {app.phone === 'play-link' && <><Title title="Add a video link" subtitle="Paste a video link to watch it on your TV." back={() => app.phoneGo('home')}/><LinkForm app={app} phone requestConnection={connect}/></>}
      {(app.phone === 'drive' || app.phone === 'phone-files') && <><Title title={app.phone === 'drive' ? 'Google Drive' : 'From this phone'} subtitle="Choose a video to watch on your TV." back={() => app.phoneGo('home')}/><FilePicker key={app.phone} app={app} phone drive={app.phone === 'drive'} requestConnection={connect}/></>}
      {app.phone === 'remote' && <Remote app={app} toTv={toTv} connect={connect}/>}
      {app.phone === 'library' && <><Title title="Your library" subtitle="Videos you’ve added, watched or saved."/><Library app={app} phone open={open}/></>}
      {app.phone === 'settings' && <><Title title="Settings"/><SettingsPanel app={app} phone onDocs={onDocs}/></>}
      {selected && <Dialog title={selected.title} close={() => select(null)}><Art src={selected.image} className="mb-4 aspect-video w-full rounded-lg"/><p className="mb-3 text-sm text-quiet">{origins[selected.sourceKind]} · {selected.durationLabel}</p><div className="flex flex-wrap gap-2"><Button onClick={() => {select(null);if (!app.device) {connect(); return;}app.play(selected,true);}}><Play/> Play on TV</Button><Button variant="secondary" aria-pressed={app.saved.includes(selected.id)} onClick={() => app.toggleSave(selected.id)}>{app.saved.includes(selected.id) ? 'Remove from saved' : 'Save to library'}</Button></div></Dialog>}
    </div>
    {(!accountPhoneScreens.includes(app.phone) || app.phone === 'account') && <nav aria-label="Phone navigation" className="sticky bottom-0 z-10 grid grid-cols-4 border-t border-rule bg-canvas px-2 pb-[max(.4rem,env(safe-area-inset-bottom))] pt-1">{tabs.map(({id,Icon,label}) => <button key={id} aria-current={app.phone === id ? 'page' : undefined} onClick={() => app.phoneGo(id)} className={`flex min-h-[59px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg text-sm font-medium hover:bg-panel ${app.phone === id ? 'text-accent' : 'text-quiet'}`}><Icon className="size-5" aria-hidden/>{label}</button>)}</nav>}
  </main>;
}
