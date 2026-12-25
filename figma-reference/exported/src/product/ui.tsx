import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Film, Folder, HardDrive, Link2, LoaderCircle, Monitor, Play, Search, Smartphone, UserRound, X } from 'lucide-react';
import { DRIVE_MOCK_ITEMS, PHONE_MOCK_FILES, TV_DEVICES, formatTime, type MediaItem } from '../data/mockData';
import { type Appearance, type Product, origins, sample } from './model';

export function Brand() {
  return <span className="inline-flex items-center gap-2.5 whitespace-nowrap text-[19px] font-semibold tracking-[-.055em]"><svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#C7B7E8"/><path d="M10.5 23V13a2.1 2.1 0 0 1 3.2-1.8l10.4 5.1a2 2 0 0 1 0 3.6l-10.4 5.1a2.1 2.1 0 0 1-3.2-2z" fill="none" stroke="#221B2D" strokeWidth="2" strokeLinejoin="round"/><path d="M21 24h5.5m-2.4-2.4 2.4 2.4-2.4 2.4" stroke="#221B2D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>StreamBridge</span>;
}
export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {variant?: 'primary' | 'secondary' | 'quiet' | 'hero' | 'glass'}) {
  const style = { primary: 'bg-ink text-canvas hover:opacity-85', secondary: 'bg-raised text-ink hover:bg-rule', quiet: 'text-ink hover:bg-raised', hero: 'bg-[#f6f1e8] text-[#19181a] hover:bg-white', glass: 'bg-black/55 text-white ring-1 ring-inset ring-white/35 hover:bg-black/75' };
  return <button {...props} className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 [&>svg]:size-[19px] ${style[variant]} ${className}`}/>;
}
export const field = 'w-full min-h-12 rounded-lg border border-rule bg-panel px-3.5 py-2.5 text-base text-ink placeholder:text-quiet';
export function Art({ src, className = '', label = '' }: {src: string; className?: string; label?: string}) {
  const [failed, setFailed] = useState('');
  return failed === src ? <div role="img" aria-label={label || 'Artwork unavailable'} className={`grid place-items-center bg-[#343039] text-[#e8dff5] ${className}`}><Film className="size-8"/></div> : <img alt={label} src={src} onError={() => setFailed(src)} className={`object-cover ${className}`}/>;
}
export function Line({ icon, title, detail, action, end, selected }: {icon?: ReactNode; title: string; detail?: string; action: () => void; end?: ReactNode; selected?: boolean}) {
  return <button aria-pressed={selected} onClick={action} className="flex min-h-[66px] w-full cursor-pointer items-center gap-3 border-b border-rule py-3 text-left hover:bg-panel"><span className={icon ? 'grid size-10 shrink-0 place-items-center rounded-lg bg-raised text-accent [&>svg]:size-5' : 'hidden'}>{icon}</span><span className="min-w-0 flex-1 break-words"><span className="block text-base font-semibold">{title}</span>{detail && <span className="mt-0.5 block text-sm text-quiet">{detail}</span>}</span>{end || <ChevronRight aria-hidden className="mr-1 size-4 shrink-0 text-quiet"/>}</button>;
}
export function Title({ title, subtitle, back }: {title: string; subtitle?: string; back?: () => void}) {
  return <header className="mb-7 max-w-3xl"><div className="flex items-center gap-3">{back && <Button aria-label="Back" variant="secondary" className="size-11 px-0" onClick={back}><ArrowLeft/></Button>}<h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-semibold leading-tight tracking-[-.055em]">{title}</h1></div>{subtitle && <p className="mt-3 text-base leading-relaxed text-quiet">{subtitle}</p>}</header>;
}
export function Empty({ title, text, children }: {title: string; text: string; children?: ReactNode}) {
  return <div className="rounded-xl bg-panel px-6 py-9"><Film aria-hidden className="mb-4 size-6 text-accent"/><h2 className="mb-1 text-2xl font-semibold tracking-tight">{title}</h2><p className="max-w-lg text-base text-quiet">{text}</p>{children && <div className="mt-5 flex flex-wrap gap-2">{children}</div>}</div>;
}
export function Progress({ value, max }: {value: number; max: number}) {
  return <div className="h-1 overflow-hidden rounded-full bg-white/35" aria-hidden><div className="h-full bg-[#d4c2f1]" style={{width: `${Math.min(100, 100 * value / Math.max(1, max))}%`}}/></div>;
}
export function Notice({ children, error = false }: {children: ReactNode; error?: boolean}) {
  return <p role={error ? 'alert' : 'status'} className={`rounded-lg border-l-2 bg-panel px-4 py-3 text-sm leading-relaxed ${error ? 'border-problem text-problem' : 'border-accent text-quiet'}`}>{children}</p>;
}
export function Dialog({ title, close, children }: {title: string; close: () => void; children: ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const node = dialog.current; node?.showModal(); return () => { node?.close(); }; }, []);
  return <dialog ref={dialog} aria-label={title} onCancel={e => {e.preventDefault(); close();}} className="fixed inset-0 m-auto max-h-[86dvh] w-[min(92vw,500px)] overflow-y-auto rounded-xl border border-rule bg-panel p-5 text-ink shadow-xl backdrop:bg-black/60 sm:p-6"><div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-semibold">{title}</h2><Button variant="quiet" aria-label="Close" onClick={close}><X/></Button></div>{children}</dialog>;
}
export function AppearancePicker({ app }: {app: Product}) {
  return <fieldset className="space-y-2"><legend className="mb-2 text-base font-semibold">Appearance</legend><div className="grid grid-cols-3 gap-1 rounded-xl bg-panel p-1">{(['System','Light','Dark'] as Appearance[]).map(mode => <Button key={mode} variant={app.appearance === mode ? 'primary' : 'quiet'} aria-pressed={app.appearance === mode} onClick={() => app.setAppearance(mode)}>{mode}</Button>)}</div><p className="text-sm text-quiet">Applies to both the TV and phone views in this browser.</p></fieldset>;
}
export function DeviceChoice({ app, onConnect }: {app: Product; onConnect: () => void}) {
  return app.device ? <label className="block space-y-2 text-sm font-semibold">Watch on<select className={field} value={app.device.id} onChange={() => onConnect()}><option value={app.device.id}>{app.device.name}</option><option value="choose">Choose another TV…</option></select></label> : <Button variant="secondary" onClick={onConnect}><Monitor/> Connect a TV</Button>;
}
export function LinkForm({ app, phone, online = false, requestConnection }: {app: Product; phone: boolean; online?: boolean; requestConnection: () => void}) {
  const [tvMode, setTvMode] = useState(online ? 'online' : 'video');
  const [tvValue, setTvValue] = useState('');
  const mode = phone ? app.linkDraft.mode : tvMode;
  const value = phone ? app.linkDraft.value : tvValue;
  const setMode = (next: string) => phone ? app.setLinkDraft(prev => ({...prev, mode: next})) : setTvMode(next);
  const setValue = (next: string) => phone ? app.setLinkDraft(prev => ({...prev, value: next})) : setTvValue(next);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const example = mode === 'video' ? 'https://example.com/meridian.mp4' : 'https://example.com/embed/screening';
  const submit = () => {
    if (phone && !app.device) { requestConnection(); return; }
    let url: URL;
    try {
      const candidate = mode === 'online' ? value.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] || value.trim() : value.trim();
      url = new URL(candidate);
      if (!/^https?:$/.test(url.protocol)) throw new Error();
    } catch { setError('Enter a complete link starting with https:// or http://.'); return; }
    if (mode === 'video' && !/\.(mp4|m3u8|mpd|webm|mov)$/i.test(url.pathname)) { setError('This looks like a webpage. Try Online player, or paste a link to the video file.'); return; }
    if (mode === 'online' && !/\/(embed|player)(\/|$)/i.test(url.pathname)) { setError('This page can’t open as an online player here. Try the sharing link for the player itself.'); return; }
    setError(''); setBusy(true);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      const isOnline = mode === 'online';
      const name = url.host === 'example.com' ? (isOnline ? 'Sample screening' : 'Meridian — sample video') : (isOnline ? `Video from ${url.hostname}` : decodeSafe(url.pathname.split('/').at(-1) || 'Video link').replace(/\.[^.]+$/, '').replace(/[-_]/g,' '));
      const base = isOnline ? sample[4] : sample[0];
      const item: MediaItem = {...base, id: url.href, title: name, description: isOnline ? 'Opened using the website’s own player.' : 'Added from a video link.', externalUrl: url.href, sourceKind: isOnline ? 'embedded-web' : 'direct-url', playerType: isOnline ? 'embedded' : 'native', watchedSec: 0};
      app.add(item); app.play(item, phone);
    }, 500);
  };
  return <form className="max-w-2xl space-y-5" onSubmit={e => { e.preventDefault(); submit(); }}>
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-panel p-1">{[['video','Video link'],['online','Online player']].map(([id, label]) => <Button type="button" key={id} aria-pressed={mode === id} variant={mode === id ? 'primary' : 'quiet'} onClick={() => {setMode(id); setError('');}}>{label}</Button>)}</div>
    {mode === 'online' && <Notice>The website provides its own controls. Some websites don’t work on TV.</Notice>}
    <label className="block space-y-2 text-sm font-semibold">{mode === 'video' ? 'Video link' : 'Player link or embed code'}<textarea className={`${field} block resize-y`} rows={2} value={value} placeholder={example} aria-invalid={!!error} aria-describedby={error ? 'link-feedback' : undefined} onChange={e => {setValue(e.target.value); setError('');}}/></label>
    <Button type="button" variant="secondary" onClick={() => {setValue(example); setError('');}}><Link2/> Use a sample link</Button>
    {error && <div id="link-feedback"><Notice error>{error}</Notice></div>}
    {phone && <DeviceChoice app={app} onConnect={requestConnection}/>}
    <Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin"/> : <Play/>}{busy ? 'Opening…' : phone ? 'Play on TV' : 'Play video'}</Button>
  </form>;
}
function decodeSafe(value: string) { try { return decodeURIComponent(value); } catch { return value; } }

export function FilePicker({ app, phone, drive, requestConnection }: {app: Product; phone: boolean; drive: boolean; requestConnection: () => void}) {
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState('');
  const [tvSelected, setTvSelected] = useState('');
  const picker = drive ? 'drive' : 'files';
  const selected = phone ? app.phonePicks[picker] : tvSelected;
  const setSelected = (id: string) => phone ? app.setPhonePicks(prev => ({...prev, [picker]:id})) : setTvSelected(id);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => { clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (!drive || app.drive !== 'loading') return;
    const timeout = window.setTimeout(() => app.setDrive('on'), 450);
    return () => clearTimeout(timeout);
  }, [drive, app.drive, app.setDrive]);
  if (drive && app.drive !== 'on') return <div className="max-w-xl space-y-4">
    <Empty title={app.drive === 'error' ? 'Google Drive access was not granted' : 'Choose videos from Drive'} text={app.drive === 'error' ? 'Try again when you’re ready to choose a video.' : 'You choose which videos to open. This preview uses sample files and won’t ask you to sign in.'}>
      <Button disabled={app.drive === 'loading'} onClick={() => app.setDrive('loading')}>{app.drive === 'loading' ? <LoaderCircle className="animate-spin"/> : <HardDrive/>}{app.drive === 'loading' ? 'Opening Drive…' : app.drive === 'error' ? 'Try again' : 'Open sample Drive'}</Button>
      {!phone && <Button variant="secondary" onClick={requestConnection}>Choose on phone</Button>}
    </Empty>
  </div>;
  const folders = DRIVE_MOCK_ITEMS.filter(item => item.kind === 'folder');
  const videos = drive ? DRIVE_MOCK_ITEMS.filter(item => item.kind === 'video') : PHONE_MOCK_FILES;
  const files = videos.filter((file, i) => (!folder || (folder === folders[0].id ? i !== 0 : i === 0)) && file.name.toLowerCase().includes(query.toLowerCase()));
  const file = files.find(x => x.id === selected);
  return <div className="max-w-2xl space-y-4">
    {!drive && <Notice>Keep StreamBridge open on your phone while this video plays.</Notice>}
    <label className="block space-y-2 text-sm font-semibold">Find a video<input className={field} type="search" value={query} placeholder="Search by filename" onChange={e => setQuery(e.target.value)}/></label>
    <div className="text-sm font-semibold text-quiet">{drive ? 'Sample files' : 'Sample phone videos'}</div>
    {folder && <Button variant="secondary" onClick={() => {setFolder(''); setSelected('');}}><ArrowLeft/> All files</Button>}
    {drive && !folder && !query && folders.map(f => <Line key={f.id} icon={<Folder/>} title={f.name} action={() => {setFolder(f.id); setSelected('');}}/>)}
    {files.map(f => <Line key={f.id} icon={<Film/>} title={f.name} detail={f.meta.split(' · ').slice(0,2).join(' · ')} selected={selected === f.id} end={selected === f.id ? <span className="text-sm font-semibold text-accent">Selected</span> : undefined} action={() => {setSelected(f.id); setFailure(false);}}/>)}
    {!files.length && <Empty title="No videos found" text="Try a different filename or choose another folder."/>}
    {phone && <DeviceChoice app={app} onConnect={requestConnection}/>}
    {failure && <Notice error>This file is no longer available. Choose another video and try again.</Notice>}
    <Button disabled={!file || busy} onClick={() => {
      if (phone && !app.device) {requestConnection(); return;}
      if (!file) return;
      setBusy(true);
      timer.current = window.setTimeout(() => {
        setBusy(false);
        if (file.id === 'v-3') {setFailure(true); return;}
        const media = sample.find(m => m.id === file.mediaId) || sample[0];
        const sourceKind = drive ? 'google-drive' : 'phone-file';
        const existing = media.sourceKind === sourceKind;
        const picked: MediaItem = existing ? media : {...media, id: file.id, title: file.name, sourceKind, watchedSec: 0, description: `Selected from ${drive ? 'Google Drive' : 'this phone'}.`};
        app.add(picked); app.play(picked, phone);
      }, 500);
    }}>{busy ? <LoaderCircle className="animate-spin"/> : <Play/>}{busy ? 'Opening…' : 'Play on TV'}</Button>
  </div>;
}

export function VideoCard({ item, app, onClick }: {item: MediaItem; app: Product; onClick: () => void}) {
  const watched = app.history[item.id] || 0;
  return <button onClick={onClick} className="group w-full min-w-0 cursor-pointer rounded-lg text-left"><div className="relative aspect-[1.86] overflow-hidden rounded-lg bg-raised"><Art src={item.image} className="h-full w-full transition duration-500 group-hover:scale-[1.035]"/>{watched > 0 && <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-2 pt-5"><Progress value={watched} max={item.durationSec}/></div>}</div><h3 className="mt-3 truncate text-base font-semibold">{item.title}</h3><p className="mt-0.5 text-sm text-quiet">{watched > 0 && watched < item.durationSec ? `${Math.ceil((item.durationSec - watched) / 60)} min left` : origins[item.sourceKind]}</p></button>;
}
export function Library({ app, phone, searchOnly = false, open }: {app: Product; phone: boolean; searchOnly?: boolean; open: (item: MediaItem) => void}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All videos');
  const items = app.library.filter(item => `${item.title} ${origins[item.sourceKind]}`.toLowerCase().includes(query.trim().toLowerCase()) && (filter === 'All videos' || (filter === 'Saved' ? app.saved.includes(item.id) : filter === 'Recently watched' ? !!app.history[item.id] : origins[item.sourceKind] === filter)));
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center gap-3"><label className="relative block w-full max-w-md"><Search className="pointer-events-none absolute left-3 top-3.5 size-5 text-quiet"/><input className={`${field} pl-10`} type="search" aria-label="Search your videos" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your videos"/></label>{!searchOnly && phone && <select value={filter} onChange={e => setFilter(e.target.value)} className={`${field} w-auto max-w-full`} aria-label="Filter videos">{['All videos', 'Recently watched','Saved','Google Drive','Phone video','Network video'].map(value => <option key={value}>{value}</option>)}</select>}</div>
    {!searchOnly && !phone && <div role="group" aria-label="Filter videos" className="flex flex-wrap gap-2">{[['All videos','All'],['Recently watched','Recent'],['Saved','Saved'],['Google Drive','Google Drive'],['Phone video','Phone'],['Network video','Network']].map(([value,label], index) => <Button data-tv-start={index === 0 ? '' : undefined} key={value} className="min-h-12 sm:text-base" variant={filter === value ? 'primary' : 'secondary'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</Button>)}</div>}
    {items.length ? <div className={`grid gap-x-4 gap-y-7 ${phone ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'}`}>{items.map(item => <VideoCard key={item.id} item={item} app={app} onClick={() => open(item)}/>)}</div> : <Empty title={query ? 'No matching videos' : 'No videos here yet'} text={query ? 'Try a different title or source.' : 'Add a link, open Drive, or send a video from your phone.'}><Button onClick={() => query ? setQuery('') : phone ? app.phoneGo('play-link') : app.tvGo('sources')}>{query ? 'Clear search' : 'Add a video'} <ArrowRight/></Button></Empty>}
  </div>;
}
export function Seek({ app }: {app: Product}) {
  if (!app.current || app.current.playerType !== 'native') return null;
  return <div className="space-y-0.5"><input type="range" aria-label="Seek through video" aria-valuetext={`${formatTime(app.time)} of ${formatTime(app.current.durationSec)}`} className="h-11 w-full cursor-pointer accent-current" min={0} max={app.current.durationSec} value={app.time} onChange={e => app.seek(Number(e.target.value))}/><div className="flex justify-between text-sm tabular-nums"><span>{formatTime(app.time)}</span><span>{formatTime(app.current.durationSec)}</span></div></div>;
}
export function SettingsPanel({ app, phone, onDocs }: {app: Product; phone: boolean; onDocs: () => void}) {
  const [confirm, setConfirm] = useState(false);
  const [help, setHelp] = useState('');
  return <div className="max-w-2xl space-y-7">
    <div><h2 className="mb-1 text-lg font-semibold">Account</h2><Line icon={<UserRound/>} title={app.profile?.name || 'StreamBridge account'} detail={app.profile ? 'Signed in' : 'Watching as a guest · Sign-in is optional'} action={() => phone ? app.phoneGo('account') : app.tvGo('account')}/></div>
    <AppearancePicker app={app}/>
    <div><h2 className="mb-1 text-lg font-semibold">Connections</h2>
      <Line icon={<Monitor/>} title={app.device?.name || 'Connect a TV'} detail={app.device ? 'Connected in this preview' : 'Use the same Wi-Fi on both devices'} action={() => phone ? app.phoneGo('discover') : app.tvGo('pair-phone')}/>
      {app.device && <Line title="Disconnect TV" action={app.disconnect}/>}
      <Line icon={<HardDrive/>} title="Google Drive" detail={app.drive === 'on' ? 'Sample Drive is open' : 'Not connected'} action={() => phone ? app.phoneGo('drive') : app.tvGo('drive')}/>
      {app.drive === 'on' && <Line title="Disconnect Google Drive" action={() => app.setDrive('off')}/>}
    </div>
    <div><h2 className="mb-2 text-lg font-semibold">Playback and privacy</h2>
      <label className="block space-y-1 text-sm font-semibold">Subtitles<select value={app.subtitles} className={field} onChange={e => app.setSubtitles(e.target.value)}>{[...new Set(['Off', 'English', ...app.current?.subtitleTracks || [], app.subtitles])].map(x => <option key={x}>{x}</option>)}</select></label>
      <Line title="Clear watch history" action={() => setConfirm(true)}/>
      <Line title="Privacy and help" detail="Learn what this preview can do" action={() => setHelp('Your TV and phone views share this browser session. No device is contacted, and no video, account or personal file is uploaded.')}/>
      <Line title="Welcome to StreamBridge" action={() => phone ? app.phoneGo('welcome') : app.tvGo('welcome')}/>
      <Line title="About this preview" action={onDocs}/>
    </div>
    {help && <Dialog close={() => setHelp('')} title="Privacy and help"><p className="text-base text-quiet">{help}</p></Dialog>}
    {confirm && <Dialog close={() => setConfirm(false)} title="Clear watch history?"><p className="mb-4 text-sm text-quiet">Your videos and saved items will stay in your library.</p><Button onClick={() => {app.clearHistory(); setConfirm(false);}}>Clear history</Button></Dialog>}
  </div>;
}
export { TV_DEVICES, Smartphone };
