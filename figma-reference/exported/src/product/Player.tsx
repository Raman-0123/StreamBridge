import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, LoaderCircle, Pause, Play, RotateCcw, RotateCw, Settings2, Smartphone, Subtitles, Volume2 } from 'lucide-react';
import { formatTime, type MediaItem } from '../data/mockData';
import { type PlaybackPhase, type Product } from './model';
import { Art, Button, Dialog, Notice } from './ui';

export const trackSupport = (item: MediaItem, type: 'audio' | 'subtitles') =>
  item.playerType === 'native' && (type === 'audio' ? item.audioTracks : item.subtitleTracks.filter(track => track !== 'Off')).some(track => !/managed by website|not available/i.test(track));

const safe = 'px-[max(1.1rem,5vw)]';
const large = 'min-h-[52px] sm:text-base';
const playerGradient = 'bg-[linear-gradient(0deg,#101014f5,#101014ba_22%,#10101400_58%),linear-gradient(180deg,#0d0d11a6,transparent_28%)]';

function StatePanel({ app, back, online }: {app: Product; back: () => void; online: boolean}) {
  const phase = app.phase;
  const busy = phase === 'starting' || phase === 'buffering';
  const finished = phase === 'finished';
  const expired = phase === 'expired';
  return <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/38 p-5">
    {busy ? <div role="status" className="flex items-center gap-3 rounded-xl bg-panel px-6 py-4 text-lg font-semibold text-ink shadow-md"><LoaderCircle aria-hidden className="size-6 animate-spin text-accent"/>{phase === 'starting' ? 'Starting video…' : 'Buffering…'}</div> :
      <div className="pointer-events-auto w-full max-w-lg space-y-4 rounded-2xl border border-rule bg-panel p-6 text-ink shadow-xl sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">{finished ? 'Video finished' : expired ? 'This video is no longer available' : 'We couldn’t play this video'}</h1>
        <p className="text-base leading-relaxed text-quiet">{finished ? app.current?.title : expired ? 'The link may have expired. Add a new link or choose another video.' : online ? 'This website may not support playback on TV. Try reloading or choose another video.' : 'The video didn’t load. Try again or choose another video.'}</p>
        <div className="flex flex-wrap gap-2">
          {finished ? <Button data-tv-start onClick={app.replay}><RotateCcw/>Watch again</Button> : !expired ? <Button data-tv-start onClick={app.retryPlayback}><RotateCw/>Try again</Button> : <Button data-tv-start onClick={() => {app.setPlaying(false);app.tvGo('sources');}}>Add a video<ChevronRight/></Button>}
          <Button variant="secondary" onClick={() => {if (finished) app.tvGo('library'); else back();}}>{finished ? 'Back to library' : 'Back'}</Button>
        </div>
      </div>}
  </div>;
}

function SeekBar({ app }: {app: Product}) {
  const item = app.current || app.selected;
  const [focused, setFocused] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const target = preview ?? Math.floor(app.time);
  const clampTime = (value: number) => Math.min(item.durationSec, Math.max(0,value));
  const fill = Math.min(100, 100 * target / Math.max(1, item.durationSec));
  const seek = (value: number) => {setPreview(clampTime(value));app.seek(clampTime(value));};
  return <div>
    <div className="relative flex items-center">
      {focused && <output className="pointer-events-none absolute -top-8 rounded-md bg-[#161419] px-2.5 py-1 text-sm font-semibold text-white tabular-nums" style={{left:`clamp(0px, calc(${fill}% - 24px), calc(100% - 72px))`}}>{formatTime(target)}</output>}
      <input type="range" min={0} max={item.durationSec} value={target} aria-label="Seek through video" aria-valuetext={`${formatTime(target)} of ${formatTime(item.durationSec)}`}
        onFocus={() => setFocused(true)} onBlur={() => {setFocused(false);setPreview(null);}}
        onKeyDown={e => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault(); e.stopPropagation();
          seek(target + (e.key === 'ArrowLeft' ? -10 : 10));
        }}
        onChange={e => {seek(Number(e.target.value));}}
        className="h-11 w-full cursor-pointer appearance-none rounded-md bg-transparent [&::-moz-range-thumb]:size-[15px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#f4ece2] [&::-moz-range-track]:h-[5px] [&::-moz-range-track]:rounded-full [&::-webkit-slider-runnable-track]:h-[5px] [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-thumb]:mt-[-5px] [&::-webkit-slider-thumb]:size-[15px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#f4ece2]"
        style={{backgroundImage:`linear-gradient(to right,#e7d4fb ${fill}%,#ffffff52 ${fill}%)`,backgroundSize:'100% 5px',backgroundPosition:'center',backgroundRepeat:'no-repeat'}}
      />
    </div>
    <div className="flex justify-between text-sm font-medium tabular-nums text-[#f2ebe3] sm:text-base"><span>{formatTime(app.time)}</span><span>{formatTime(item.durationSec)}</span></div>
  </div>;
}

function PlayerOptions({app, item, toPhone, online}: {app: Product; item: MediaItem; toPhone: () => void; online: boolean}) {
  const menu = app.playerMenu;
  if (!menu) return null;
  const close = () => app.setPlayerMenu(null);
  const sampleState = (phase: PlaybackPhase) => {
    close();
    if (phase === 'finished') app.seek(item.durationSec);
    else {if (phase === 'error' || phase === 'expired') app.setPlaying(false); app.setPhase(phase);}
  };
  const speedOptions = [0.75,1,1.25,1.5,2];
  const qualityOptions = item.quality.includes('4K') ? ['Auto','4K','1080p','720p'] : item.quality.includes('1080') ? ['Auto','1080p','720p'] : ['Auto'];
  const supportsQuality = item.sourceKind === 'direct-url' && qualityOptions.length > 1;
  const track = menu === 'audio' ? 'audio' : 'subtitles';
  const options = menu === 'audio' ? item.audioTracks : item.subtitleTracks;
  return <Dialog title={menu === 'audio' ? 'Audio' : menu === 'subtitles' ? 'Subtitles' : 'Playback options'} close={close}>
    {menu !== 'settings' ? trackSupport(item,track) ? <div className="grid gap-2">
      {options.map(opt => {
        const selected = (menu === 'audio' ? app.audio : app.subtitles) === opt;
        return <Button key={opt} aria-pressed={selected} variant={selected ? 'primary' : 'secondary'} className="justify-between text-left" onClick={() => {if (menu === 'audio') app.setAudio(opt); else app.setSubtitles(opt);close();}}>{opt}{selected && <Check/>}</Button>;
      })}
    </div> : <Notice>{menu === 'audio' ? 'No alternate audio tracks are available for this video.' : 'This video doesn’t include subtitles.'}</Notice> : <div className="space-y-4">
      {!online && <>
        <fieldset><legend className="mb-2 text-base font-semibold">Playback speed</legend><div className="flex flex-wrap gap-2">{speedOptions.map(speed => <Button key={speed} variant={speed === app.speed ? 'primary' : 'secondary'} aria-pressed={speed === app.speed} onClick={() => app.setSpeed(speed)}>{speed === 1 ? 'Normal' : `${speed}×`}</Button>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-base font-semibold">Video quality</legend>{supportsQuality ? <div className="flex flex-wrap gap-2">{qualityOptions.map(quality => <Button key={quality} variant={quality === app.quality ? 'primary' : 'secondary'} aria-pressed={quality === app.quality} onClick={() => app.setQuality(quality)}>{quality}</Button>)}</div> : <p className="text-sm text-quiet">This video only has one quality available.</p>}</fieldset>
      </>}
      <Button variant="secondary" onClick={() => {close();app.phoneGo('remote');toPhone();}}><Smartphone/>Open phone remote</Button>
      <details className="border-t border-rule pt-1"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-quiet">Try playback states</summary><div className="flex flex-wrap gap-2">
        {!online && <><Button variant="secondary" onClick={() => sampleState('buffering')}>Buffering</Button><Button variant="secondary" onClick={() => sampleState('finished')}>Finished</Button></>}
        <Button variant="secondary" onClick={() => sampleState('error')}>Playback error</Button><Button variant="secondary" onClick={() => sampleState('expired')}>Expired link</Button>
      </div></details>
    </div>}
  </Dialog>;
}

export default function Player({app, back, online, toPhone}: {app: Product; back: () => void; online: boolean; toPhone: () => void}) {
  const item = app.current || app.selected;
  const [hidden, setHidden] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const primary = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLElement>(null);
  const autoHide = !online && app.playing && app.phase === 'ready' && !app.playerMenu;
  const visible = !autoHide || !hidden;
  const reveal = () => {
    setHidden(false);
    clearTimeout(timer.current);
    if (autoHide) timer.current = window.setTimeout(() => {setHidden(true);stage.current?.focus({preventScroll:true});}, 5200);
  };
  useEffect(() => {
    reveal();
    return () => clearTimeout(timer.current);
  }, [autoHide, item.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (app.playerMenu || ['Escape','Backspace','BrowserBack'].includes(e.key)) return;
      if (!visible && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Tab'].includes(e.key)) {
        if (e.key !== 'Tab') {e.preventDefault();e.stopImmediatePropagation();}
        requestAnimationFrame(() => primary.current?.focus({preventScroll:true}));
      }
      reveal();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [visible, autoHide, app.playerMenu]);
  const paused = !online && !app.playing && app.phase === 'ready';
  const actionable = app.phase === 'ready';
  return <section ref={stage} tabIndex={-1} aria-label={online ? 'Website video player' : 'TV video player'} onPointerMove={reveal} onPointerDown={reveal}
    className="relative isolate flex min-h-dvh flex-col justify-between overflow-hidden bg-[#151519] text-[#f7f0e8] outline-none">
    <Art src={item.image} className="absolute inset-0 -z-20 h-full w-full"/>
    {visible && <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 ${playerGradient}`}/>}
    {visible && (actionable || app.phase === 'starting' || app.phase === 'buffering') ? <div className={`${safe} flex items-center justify-between gap-3 pt-[max(1rem,5vh)] [--app-accent:#e4d4ff]`}>
      <Button variant="glass" className={large} onClick={back}><ArrowLeft/> Back</Button>
      <span className="rounded-full bg-black/65 px-3 py-1.5 text-sm font-medium text-[#f4eadd]">{online ? 'Online player preview' : 'Playback preview'}</span>
    </div> : <div/>}
    {!actionable && <StatePanel app={app} online={online} back={back}/>}
    {paused && <div className="pointer-events-none absolute inset-0 grid place-items-center"><span role="status" className="inline-flex items-center gap-2 rounded-xl bg-black/72 px-5 py-3 text-lg font-semibold"><Pause className="size-5" fill="currentColor"/>Paused</span></div>}
    {visible && actionable ? <div className={`${safe} space-y-3 pb-[max(1.25rem,5vh)] pt-14 [--app-accent:#e4d4ff] sm:space-y-5`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h1 className="text-[clamp(1.45rem,3.1vw,3rem)] font-semibold leading-tight tracking-[-.05em]">{item.title}</h1>{!online && app.speed !== 1 && <span className="text-sm text-[#ebded6]">{app.speed}× speed</span>}</div>
      {!online && <SeekBar app={app}/>}
      {online && <p className="max-w-xl rounded-md bg-black/50 p-2 text-base text-[#f7f0e8]">Use the website’s own playback controls. Some websites don’t work on TV.</p>}
      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {online ? <Button data-tv-start variant="hero" className={large} onClick={app.retryPlayback}><RotateCw/> Reload</Button> : <>
            <Button variant="glass" className={large} aria-label="Rewind 10 seconds" onClick={() => app.seek(app.time-10)}><RotateCcw/><span>10</span></Button>
            <button ref={primary} data-tv-start className={`${large} inline-flex min-w-28 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#f6f1e8] px-4 font-semibold text-[#19181a] hover:bg-white`} onClick={() => app.setPlaying(!app.playing)}>{app.playing ? <Pause size={21} fill="currentColor"/> : <Play size={21} fill="currentColor"/>}{app.playing ? 'Pause' : 'Play'}</button>
            <Button variant="glass" className={large} aria-label="Forward 10 seconds" onClick={() => app.seek(app.time+10)}><RotateCw/><span>10</span></Button>
          </>}
        </div>
        <div className="flex flex-wrap gap-2">
          {!online && <><Button variant="glass" className={large} aria-haspopup="dialog" onClick={() => app.setPlayerMenu('audio')}><Volume2/> Audio</Button><Button variant="glass" className={large} aria-haspopup="dialog" onClick={() => app.setPlayerMenu('subtitles')}><Subtitles/> Subtitles</Button></>}
          <Button variant="glass" className={large} aria-haspopup="dialog" onClick={() => app.setPlayerMenu('settings')}><Settings2/> Options</Button>
        </div>
      </div>
    </div> : <div/>}
    <PlayerOptions app={app} item={item} online={online} toPhone={toPhone}/>
  </section>;
}
