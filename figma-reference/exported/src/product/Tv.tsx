import { useEffect, useState, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, Globe2, HardDrive, Info, Link2, Monitor, Play, Plus, Smartphone, Wifi } from 'lucide-react';
import QrPlaceholder from '../components/shared/QrPlaceholder';
import { Art, Button, Dialog, Empty, FilePicker, Library, LinkForm, Notice, SettingsPanel, Title, VideoCard } from './ui';
import Player from './Player';
import { AccountForm, ProfilePanel, TvAccountCode, TvWelcome } from './Account';
import { origins, sample, type Product } from './model';
import type { MediaItem } from '../data/mockData';

export const tvPadding = 'mx-auto w-full max-w-[1800px] px-5 sm:px-9 lg:px-[4.45%]';
export function useTvKeys(root: RefObject<HTMLDivElement | null>, enabled: boolean, back: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const keydown = (e: KeyboardEvent) => {
      const target = document.activeElement as HTMLElement | null;
      if (e.defaultPrevented) return;
      const dialog = root.current?.querySelector('dialog[open]');
      if (e.key === 'Escape' || e.key === 'BrowserBack' || (e.key === 'Backspace' && !target?.matches('input,textarea'))) {
        e.preventDefault();
        if (dialog) dialog.querySelector<HTMLButtonElement>('button[aria-label="Close"]')?.click();
        else back();
        return;
      }
      const sideways = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
      if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) || target?.matches('select,textarea') || (sideways && target?.matches('input'))) return;
      const scope = dialog || root.current;
      const elements = Array.from(scope?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select, textarea, summary') || []).filter(el => el.getClientRects().length);
      if (!elements.length) return;
      const live = target && elements.includes(target) ? target : null;
      if (!live) {e.preventDefault(); const first = scope?.querySelector<HTMLElement>('[data-tv-start]:not(:disabled)') || elements[0]; first.dataset.dpadFocus = 'true'; first.focus(); return;}
      const rect = live.getBoundingClientRect();
      const cx = (rect.left + rect.right)/2, cy = (rect.top + rect.bottom)/2;
      const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
      const sign = e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1;
      let best: HTMLElement | undefined;
      let score = Infinity;
      for (const el of elements) {
        if (el === live) continue;
        const r = el.getBoundingClientRect(), x = (r.left + r.right)/2 - cx, y = (r.top + r.bottom)/2 - cy;
        const along = sign * (horizontal ? x : y), across = Math.abs(horizontal ? y : x);
        if (along < 12) continue;
        const rank = along + across * 2.4 + (along < across * .55 ? 160 : 0);
        if (rank < score) { score = rank; best = el; }
      }
      if (best) {e.preventDefault(); delete live.dataset.dpadFocus; best.dataset.dpadFocus = 'true'; best.focus({preventScroll:true}); best.scrollIntoView({block:'nearest',inline:'nearest'});}
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [root, enabled, back]);
}

function Rows({ app, select }: {app: Product; select: (item: MediaItem) => void}) {
  const watching = app.library.filter(m => app.history[m.id] > 0 && app.history[m.id] < m.durationSec).slice(0,4);
  const rows = [{title: 'Continue watching', items: watching}, {title: 'Your videos', items: [...app.library.filter(m => !watching.includes(m)), ...watching].slice(0,4)}];
  return <div className={`${tvPadding} space-y-9 pb-12 pt-6`}>
    {rows.filter(row => row.items.length).map(row => <section key={row.title}><div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-[clamp(1.35rem,2.1vw,2rem)] font-semibold tracking-[-.045em]">{row.title}</h2><Button variant="quiet" onClick={() => app.tvGo('library')} className="shrink-0 text-quiet">View library <ChevronRight/></Button></div><div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-5">{row.items.map(item => <VideoCard key={item.id} item={item} app={app} onClick={() => select(item)}/>)}</div></section>)}
  </div>;
}
function Feature({ app, detail = false, back }: {app: Product; detail?: boolean; back: () => void}) {
  const [index, setIndex] = useState(0);
  const items = app.library.slice(0,4);
  const item = detail ? app.selected : items[index % items.length];
  if (!item) return null;
  const progress = app.history[item.id];
  const resume = progress > 0 && progress < item.durationSec;
  return <section className="relative isolate min-h-[450px] overflow-hidden bg-[#22242a] text-[#f7f2eb] lg:min-h-[510px]">
    <Art src={item.image} className="absolute inset-0 -z-30 h-full w-full object-[center_46%]"/>
    <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,#111417_0%,#111417ed_13%,#11141792_40%,#11141712_74%),linear-gradient(0deg,#111315_0%,transparent_45%)] max-sm:bg-[linear-gradient(90deg,#101215db,#10121538),linear-gradient(0deg,#111315,transparent_80%)]"/>
    <div className={`${tvPadding} relative flex min-h-[450px] flex-col justify-end pb-10 pt-14 lg:min-h-[510px] lg:pb-14`}>
      {detail && <Button variant="glass" onClick={back} className="mb-5 w-fit"><ArrowLeft/> Back</Button>}
      <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.24em] text-[#f2d8aa]"><span className="h-px w-7 bg-current"/>{detail ? origins[item.sourceKind] : 'From your library'}</div>
      <h1 className="max-w-[760px] text-[clamp(2.9rem,6.25vw,6.6rem)] font-semibold leading-[.98] tracking-[-.074em] [text-wrap:balance]">{item.title === sample[0].title ? <>The Meridian<br className="hidden lg:block"/> Peaks</> : item.title}</h1>
      <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#e5ded5] sm:text-base"><span>{item.durationLabel}</span><span aria-hidden>·</span><span>{item.quality === 'Provider Auto' ? 'Online player' : item.quality}</span>{!detail && <><span aria-hidden>·</span><span>{origins[item.sourceKind]}</span></>}</p>
      <p className="mt-3 max-w-[470px] text-base leading-relaxed text-[#e5ded5]">{item.description}</p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Button data-tv-start variant="hero" className="min-h-[50px] px-5 sm:text-base" onClick={() => app.play(item)}><Play fill="currentColor"/>{resume ? 'Resume' : 'Play'}</Button>
        {detail ? <Button variant="glass" onClick={() => app.toggleSave(item.id)} aria-pressed={app.saved.includes(item.id)}>{app.saved.includes(item.id) ? <Check/> : <Bookmark/>}{app.saved.includes(item.id) ? 'Saved' : 'Save to library'}</Button> : <><Button variant="glass" className="min-h-[50px] px-5 sm:text-base" onClick={() => {app.choose(item);app.tvGo('details');}}><Info/> Details</Button><Button variant="glass" className="min-h-[50px] px-5 sm:text-base" onClick={() => app.tvGo('sources')}><Plus/> Add a video</Button></>}
      </div>
      {!detail && items.length > 1 && <div className="mt-4 flex w-fit items-center gap-2 lg:absolute lg:bottom-14 lg:right-[4.45%]" aria-label="Featured videos"><Button variant="glass" className="size-11 px-0" aria-label="Previous featured video" onClick={() => setIndex((index - 1 + items.length) % items.length)}><ChevronLeft/></Button><span aria-live="polite" className="px-2 text-sm tabular-nums">{String(index % items.length + 1).padStart(2,'0')} <span className="mx-1 text-[#c3bbb2]">/</span> {String(items.length).padStart(2,'0')}</span><Button variant="glass" className="size-11 px-0" aria-label="Next featured video" onClick={() => setIndex((index+1)%items.length)}><ChevronRight/></Button></div>}
    </div>
  </section>;
}

const sourceOptions = [
  {id:'link', title:'Add a video link', desc:'Paste a link to a video you can access.', icon:Link2},
  {id:'drive', title:'Google Drive', desc:'Choose a video from Drive.', icon:HardDrive},
  {id:'phone', title:'From your phone', desc:'Send a video from your phone to this TV.', icon:Smartphone},
  {id:'online', title:'Online player', desc:'Open a supported website player on your TV.', icon:Globe2},
  {id:'network', title:'From your network', desc:'Browse videos from a computer or storage on your Wi-Fi.', icon:Wifi},
] as const;

export default function Tv({ app, back, toPhone, onDocs }: {app: Product; back: () => void; toPhone: () => void; onDocs: () => void}) {
  const [online, setOnline] = useState(false);
  const [network, setNetwork] = useState(false);
  const [manual, setManual] = useState(false);
  const select = (item: MediaItem) => {app.choose(item); app.tvGo('details');};
  const goPhone = () => {app.phoneGo('discover'); toPhone();};
  if (app.tv === 'home' && app.library.length) return <><Feature app={app} back={back}/><Rows app={app} select={select}/></>;
  if (app.tv === 'details') return <><Feature app={app} detail back={back}/><section className={`${tvPadding} py-8`}><h2 className="text-xl font-semibold">About this video</h2><p className="mt-2 text-base text-quiet">{origins[app.selected.sourceKind]} · {app.selected.durationLabel}{app.selected.playerType === 'embedded' ? ' · Playback depends on the website.' : ` · ${app.selected.subtitleTracks.length > 1 ? 'Subtitles available' : 'No subtitles'}`}</p></section></>;
  if (app.tv === 'player' || app.tv === 'embedded-player') return <Player key={app.tv + app.current?.id} app={app} online={app.tv === 'embedded-player'} back={back} toPhone={toPhone}/>;
  if (app.tv === 'welcome') return <TvWelcome app={app}/>;
  return <section className={`${tvPadding} min-h-[70vh] pb-12 pt-8 lg:pt-12`}>
    {app.tv === 'home' && <><Title title="Make yourself at home." subtitle="Bring your own videos to the big screen."/><Empty title="Your library starts here" text="Add a link, choose from Google Drive, or send a video from your phone."><Button onClick={() => {setOnline(false);app.tvGo('add-url');}}>Add a link</Button><Button variant="secondary" onClick={() => app.tvGo('drive')}>Google Drive</Button><Button variant="secondary" onClick={() => app.tvGo('pair-phone')}>Use your phone</Button></Empty></>}
    {(app.tv === 'library' || app.tv === 'search') && <><Title title={app.tv === 'search' ? 'Search' : 'Your library'} subtitle="Videos you’ve added, watched or saved." back={app.tv === 'search' ? back : undefined}/><Library key={app.tv} app={app} phone={false} searchOnly={app.tv === 'search'} open={select}/></>}
    {app.tv === 'sources' && <><Title title="Add a video" subtitle="Choose where you’d like to watch from."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sourceOptions.map(({id,title,desc,icon:Icon}) => <button key={id} onClick={() => {
      if (id === 'link' || id === 'online') {setOnline(id === 'online'); app.tvGo('add-url');} else if (id === 'drive') app.tvGo('drive'); else if (id === 'phone') app.tvGo('pair-phone'); else setNetwork(true);
    }} className="min-h-36 cursor-pointer rounded-xl bg-panel p-5 text-left hover:bg-raised"><Icon className="mb-3 size-6 text-accent"/><h2 className="text-xl font-semibold">{title}</h2><p className="mt-1 text-base text-quiet">{desc}</p></button>)}</div>{network && <Dialog title="Videos on your network" close={() => setNetwork(false)}><div className="grid gap-3">{app.library.filter(x => x.sourceKind === 'local-network').map(x => <Button variant="secondary" key={x.id} onClick={() => {setNetwork(false);select(x);}}>{x.title}</Button>)}{!app.library.some(x => x.sourceKind === 'local-network') && <p className="text-quiet">No network videos have been added.</p>}</div></Dialog>}</>}
    {app.tv === 'add-url' && <><Title title={online ? 'Open an online player' : 'Add a video link'} subtitle="Paste a video link to watch it on your TV." back={back}/><LinkForm app={app} phone={false} online={online} requestConnection={goPhone}/><div className="mt-7 max-w-2xl border-t border-rule pt-5"><p className="mb-3 text-base text-quiet">It’s easier to paste a long link on your phone and send it to this TV.</p><Button variant="secondary" onClick={() => {app.phoneGo('play-link');toPhone();}}><Smartphone/> Add the link from your phone</Button></div></>}
    {app.tv === 'drive' && <><Title title="Google Drive" subtitle="Find a video and choose Play on TV." back={back}/><FilePicker app={app} phone={false} drive requestConnection={() => {app.phoneGo('drive');toPhone();}}/></>}
    {app.tv === 'pair-phone' && <><Title title={app.device ? 'Your connected TV' : 'Connect your phone'} subtitle="Use the same Wi-Fi on your phone and TV." back={back}/>{app.device && !manual ? <div className="max-w-lg space-y-4"><Empty title={app.device.name} text="Your phone can send videos and control playback in this preview."><Button onClick={() => {app.phoneGo('remote');toPhone();}}><Monitor/> Open phone remote</Button><Button variant="secondary" onClick={app.disconnect}>Disconnect</Button></Empty><Button variant="quiet" onClick={() => setManual(true)}>Show connection code</Button></div> : <div className="grid w-fit gap-7 rounded-xl bg-panel p-6 sm:grid-cols-[180px_1fr]"><QrPlaceholder size={168}/><div className="space-y-3"><p className="max-w-sm text-base">Open StreamBridge on your phone and choose <strong>Scan the code</strong>, or use the code below.</p><p className="text-2xl font-semibold tracking-[.13em]">SB-4829</p><p className="text-sm text-quiet">Sample QR code · not scannable</p>{app.pending && <Notice>Waiting for confirmation on your phone.</Notice>}<Button onClick={goPhone}>Open phone app <ArrowRight/></Button></div></div>}</>}
    {app.tv === 'settings' && <><Title title="Settings"/><SettingsPanel app={app} phone={false} onDocs={onDocs}/></>}
    {app.tv === 'account' && <ProfilePanel app={app} phone={false} back={back}/>}
    {app.tv === 'account-code' && <TvAccountCode app={app} back={back} toPhone={toPhone}/>}
    {app.tv === 'account-entry' && <AccountForm app={app} mode="sign-in" phone={false} back={back}/>}
  </section>;
}
