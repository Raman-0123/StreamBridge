import { useEffect, useState } from 'react';
import { SAMPLE_MEDIA, TV_DEVICES, type MediaItem, type TvDevice } from '../data/mockData';
import type { TvScreenId, PhoneScreenId } from '../types/appState';

export const sample = SAMPLE_MEDIA.map((item, index) => ({
  ...item,
  ...(index === 0 ? { image: '/assets/meridian-ridge.jpg', description: 'Follow a quiet expedition through wild valleys and glacial rivers to the last light of the Meridian range.' } : {}),
}));
export const origins = { 'local-network': 'Network video', 'google-drive': 'Google Drive', 'direct-url': 'Video link', 'phone-file': 'Phone video', 'embedded-web': 'Online player' };
export type Appearance = 'System' | 'Light' | 'Dark';
export type PlaybackPhase = 'starting' | 'buffering' | 'ready' | 'finished' | 'error' | 'expired';
export type PlaybackMenu = 'audio' | 'subtitles' | 'settings';
export type Profile = {name: string; email: string};
export const sampleProfile = {name:'Alex Morgan', email:'alex@example.com'};
export const samplePassword = 'samplepass';

export function useProduct() {
  const [appearance, setAppearance] = useState<Appearance>(() => {
    try { const value = localStorage.getItem('streambridge.appearance'); if (value === 'Light' || value === 'Dark' || value === 'System') return value; } catch { /* storage unavailable */ }
    return 'Dark';
  });
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const change = () => setSystemDark(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  useEffect(() => { try { localStorage.setItem('streambridge.appearance', appearance); } catch { /* storage unavailable */ } }, [appearance]);
  const theme = appearance === 'Dark' || (appearance === 'System' && systemDark) ? 'dark' : 'light';
  const [tv, tvGo] = useState<TvScreenId>('home');
  const [phone, phoneGo] = useState<PhoneScreenId>('home');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accountCode, setAccountCode] = useState<{pin: string; expires: number} | null>(null);
  const newAccountCode = () => setAccountCode(previous => ({pin: String(previous ? Number(previous.pin) % 899999 + 100001 : 483629), expires: Date.now() + 120000}));
  const [device, setDevice] = useState<TvDevice | null>(TV_DEVICES[0]);
  const [pending, setPending] = useState<TvDevice | null>(null);
  const [pairConfirmed, setPairConfirmed] = useState(false);
  const [library, setLibrary] = useState<MediaItem[]>(sample);
  const [saved, setSaved] = useState<string[]>(sample.filter(x => x.saved).map(x => x.id));
  const [history, setHistory] = useState<Record<string, number>>(Object.fromEntries(sample.filter(x => x.watchedSec).map(x => [x.id, x.watchedSec])));
  const [selected, choose] = useState<MediaItem>(sample[0]);
  const [current, setCurrent] = useState<MediaItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState<PlaybackPhase>('ready');
  const [playerMenu, setPlayerMenu] = useState<PlaybackMenu | null>(null);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState('Auto');
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(65);
  const [audio, setAudio] = useState('English');
  const [subtitles, setSubtitles] = useState('Off');
  const [drive, setDrive] = useState<'off' | 'loading' | 'on' | 'error'>('off');
  const [linkDraft, setLinkDraft] = useState({ mode:'video', value:'' });
  const [phonePicks, setPhonePicks] = useState({drive:'', files:''});
  const [toast, notice] = useState('');
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => notice(''), 3000); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (phase !== 'starting' && phase !== 'buffering') return;
    const timer = window.setTimeout(() => setPhase('ready'), phase === 'starting' ? 800 : 1600);
    return () => clearTimeout(timer);
  }, [phase, current]);
  useEffect(() => { if (!playing || !current || current.playerType === 'embedded' || phase !== 'ready' || tv !== 'player') return; const timer = window.setInterval(() => setTime(t => Math.min(t + speed, current.durationSec)), 1000); return () => clearInterval(timer); }, [playing, current, phase, speed, tv]);
  useEffect(() => {
    if (!current || current.playerType === 'embedded') return;
    setHistory(prev => prev[current.id] === time || (!time && prev[current.id] == null) ? prev : { ...prev, [current.id]: time });
    if (time >= current.durationSec) {setPlaying(false);setPhase('finished');setPlayerMenu(null);}
  }, [current, time]);
  const play = (item: MediaItem, fromPhone = false) => {
    if (fromPhone && !device) { phoneGo('discover'); return; }
    setCurrent(item); choose(item); setTime(history[item.id] >= item.durationSec ? 0 : history[item.id] || 0);
    setPlaying(item.playerType !== 'embedded'); setAudio(item.audioTracks[0] || 'Default');
    setPhase('starting'); setPlayerMenu(null); setSpeed(1); setQuality('Auto');
    setSubtitles('Off'); tvGo(item.playerType === 'embedded' ? 'embedded-player' : 'player');
    if (fromPhone) { phoneGo('remote'); notice(`Sent to ${device?.name}`); }
  };
  const seek = (value: number) => {
    if (current?.playerType !== 'native') return;
    if (phase === 'finished' && value < current.durationSec) setPhase('ready');
    setTime(Math.max(0, Math.min(current.durationSec, value)));
  };
  const replay = () => {setTime(0);setPlaying(true);setPhase('starting');};
  const retryPlayback = () => {setPlaying(current?.playerType === 'native');setPhase('starting');};
  const pair = (candidate: TvDevice) => {
    setDevice(candidate); setPending(null); setPairConfirmed(true); phoneGo('discover');
    if (tv === 'pair-phone') tvGo('home');
  };
  const disconnect = () => { setDevice(null); setPairConfirmed(false); notice('TV disconnected'); };
  const add = (item: MediaItem) => setLibrary(prev => prev.some(x => x.id === item.id) ? prev : [item, ...prev]);
  const toggleSave = (id: string) => setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const clearHistory = () => { setPlaying(false); setTime(0); setHistory({}); notice('Watch history cleared'); };
  const emptyLibrary = () => { setLibrary([]); setSaved([]); setCurrent(null); clearHistory(); };
  const restoreLibrary = () => { setLibrary(sample); setSaved(sample.filter(x => x.saved).map(x => x.id)); setHistory(Object.fromEntries(sample.filter(x => x.watchedSec).map(x => [x.id, x.watchedSec]))); };
  return { appearance, setAppearance, theme, tv, tvGo, phone, phoneGo, profile, setProfile, accountCode, setAccountCode, newAccountCode, device, pending, setPending, pairConfirmed, setPairConfirmed, pair, disconnect, library, saved, toggleSave, history, clearHistory, emptyLibrary, restoreLibrary, selected, choose, current, playing, setPlaying, phase, setPhase, playerMenu, setPlayerMenu, speed, setSpeed, quality, setQuality, replay, retryPlayback, time, seek, volume, setVolume, audio, setAudio, subtitles, setSubtitles, drive, setDrive, toast, notice, play, add, linkDraft, setLinkDraft, phonePicks, setPhonePicks };
}
export type Product = ReturnType<typeof useProduct>;
