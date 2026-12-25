import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Monitor, Search, Smartphone } from 'lucide-react';
import Tv, { tvPadding, useTvKeys } from './product/Tv';
import Phone from './product/Phone';
import { Brand, Button } from './product/ui';
import { useProduct } from './product/model';
import type { TvScreenId } from './types/appState';

const Studio = lazy(() => import('./Studio'));
const tvNav = [{id:'home',label:'Home'},{id:'library',label:'Library'},{id:'sources',label:'Add'},{id:'settings',label:'Settings'}] as const;
const backRoute: Partial<Record<TvScreenId, TvScreenId>> = {
  player:'details', 'embedded-player':'details', details:'home', 'add-url':'sources', drive:'sources', search:'library',
  account:'settings', 'account-code':'account', 'account-entry':'account-code',
};
function desiredView() {
  if (window.location.hash === '#phone') return 'phone';
  if (window.location.hash === '#tv') return 'tv';
  return window.matchMedia('(max-width: 640px)').matches ? 'phone' : 'tv';
}
export default function App() {
  const app = useProduct();
  const [view, setView] = useState<'tv'|'phone'>(desiredView);
  const [docs, setDocs] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const switcher = useRef<HTMLDetailsElement>(null);
  const section = useRef<HTMLDivElement>(null);
  const oldScreen = useRef(app.tv);
  const lastTvPage = useRef<TvScreenId>('home');
  useEffect(() => {
    const update = () => setView(desiredView());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const switchTo = (value: 'tv'|'phone') => {
    setView(value);
    if (window.location.hash !== `#${value}`) window.location.hash = value;
    if (switcher.current) switcher.current.open = false;
    window.scrollTo(0,0);
  };
  const back = useCallback(() => {
    if (app.playerMenu) {app.setPlayerMenu(null);return;}
    if (app.tv === 'home') return;
    if (app.tv === 'player' || app.tv === 'embedded-player') app.setPlaying(false);
    if (app.tv === 'details') {app.tvGo(lastTvPage.current);return;}
    app.tvGo(backRoute[app.tv] || 'home');
  }, [app.tv, app.tvGo, app.playerMenu, app.setPlaying, app.setPlayerMenu]);
  useTvKeys(root, view === 'tv' && !docs, back);
  useEffect(() => {
    if (view === 'tv' && oldScreen.current !== app.tv) {
      if (app.tv === 'details' && ['home','library','search','sources'].includes(oldScreen.current)) lastTvPage.current = oldScreen.current;
      oldScreen.current = app.tv;
      window.scrollTo(0,0);
      section.current?.focus({preventScroll:true});
    }
  }, [app.tv, view]);
  useEffect(() => { if (view === 'phone') window.scrollTo(0,0); }, [app.phone, view]);
  const navigate = (screen: TvScreenId) => { app.tvGo(screen); window.scrollTo(0,0); };
  const openDocs = () => { setDocs(true); window.scrollTo(0,0); };
  const selectedTab = ['search','details'].includes(app.tv) ? 'library' : ['add-url','drive','pair-phone'].includes(app.tv) ? 'sources' : app.tv;
  const immersive = view === 'tv' && (app.tv === 'player' || app.tv === 'embedded-player');

  if (docs) return <div className="min-h-screen bg-[#101014] text-white"><div className="mx-auto max-w-[1600px] px-4 py-2"><Button variant="glass" onClick={() => {setDocs(false);window.scrollTo(0,0);}}><ArrowLeft/> Back to StreamBridge</Button></div><Suspense fallback={<p className="p-6">Opening design documentation…</p>}><Studio/></Suspense></div>;

  return <div ref={root} data-product data-theme={app.theme} className="min-h-screen bg-canvas text-ink [&_button]:outline-offset-4">
    {!immersive && <header className="sticky top-0 z-30 border-b border-rule bg-canvas">
      <div className={`${view === 'tv' ? tvPadding : 'mx-auto w-full max-w-[1100px] px-5 sm:px-8'} flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-0 md:min-h-[74px]`}>
        <button className="my-1 inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-md" aria-label="StreamBridge home" onClick={() => view === 'tv' ? navigate('home') : app.phoneGo('home')}><Brand/></button>
        {view === 'tv' && <nav aria-label="TV navigation" className="order-3 flex w-full justify-start gap-5 self-stretch md:order-none md:w-auto md:justify-center lg:gap-8">
          {tvNav.map(tab => <button key={tab.id} onClick={() => navigate(tab.id)} aria-current={selectedTab === tab.id ? 'page' : undefined} className={`relative min-h-12 cursor-pointer px-1 text-[15px] font-medium transition hover:text-ink ${selectedTab === tab.id ? 'text-ink after:absolute after:inset-x-1 after:bottom-0 after:h-[2px] after:rounded-full after:bg-accent' : 'text-quiet'}`}>{tab.label}</button>)}
        </nav>}
        <div className="flex items-center gap-1 sm:gap-2">
          {view === 'tv' && <>
            <Button className="size-11 px-0" variant="quiet" aria-label="Search" onClick={() => navigate('search')}><Search/></Button>
            <button onClick={() => navigate('pair-phone')} aria-label={app.device ? 'Phone connected, manage connection' : 'Connect phone'} className="hidden min-h-11 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm font-medium text-quiet hover:bg-panel sm:flex"><span className={`size-[7px] rounded-full ${app.device ? 'bg-good' : 'bg-quiet'}`}/><span className="hidden lg:inline">{app.device ? 'Phone connected' : 'Connect phone'}</span><Smartphone className="size-4 lg:hidden"/></button>
          </>}
          <details ref={switcher} className="relative">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg bg-panel px-3 text-sm font-semibold hover:bg-raised [&::-webkit-details-marker]:hidden">{view === 'tv' ? <Monitor className="size-4"/> : <Smartphone className="size-4"/>}<span>{view === 'tv' ? 'TV app' : 'Phone app'}</span><ChevronDown className="size-4 text-quiet"/></summary>
            <div className="absolute right-0 top-[calc(100%+.5rem)] w-[210px] space-y-1 rounded-xl border border-rule bg-panel p-2 shadow-xl">
              <Button className="w-full justify-start" variant={view === 'tv' ? 'secondary' : 'quiet'} onClick={() => switchTo('tv')}><Monitor/> TV app</Button>
              <Button className="w-full justify-start" variant={view === 'phone' ? 'secondary' : 'quiet'} onClick={() => switchTo('phone')}><Smartphone/> Phone app</Button>
              <div className="my-1 border-t border-rule"/>
              <Button className="w-full justify-start" variant="quiet" onClick={() => {
                if (switcher.current) switcher.current.open = false;
                if (view === 'tv') navigate('welcome'); else app.phoneGo('welcome');
              }}>Welcome</Button>
              <Button className="w-full justify-start" variant="quiet" onClick={openDocs}>Design documentation</Button>
              <Button className="w-full justify-start" variant="quiet" onClick={() => {
                if (app.library.length) app.emptyLibrary(); else app.restoreLibrary();
                if (switcher.current) switcher.current.open = false;
              }}>{app.library.length ? 'Preview empty library' : 'Restore sample videos'}</Button>
              <Button className="w-full justify-start" variant="quiet" onClick={() => {
                app.setDrive('error');
                if (view === 'tv') navigate('drive'); else app.phoneGo('drive');
                if (switcher.current) switcher.current.open = false;
              }}>Preview Drive access error</Button>
            </div>
          </details>
        </div>
      </div>
    </header>}
    {view === 'tv' ? <main ref={section} tabIndex={-1}><Tv app={app} back={back} toPhone={() => switchTo('phone')} onDocs={openDocs}/></main> : <Phone app={app} toTv={() => switchTo('tv')} onDocs={openDocs}/>}
    {app.toast && <div role="status" className="fixed bottom-20 left-1/2 z-40 max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-canvas shadow-lg md:bottom-5">{app.toast}</div>}
    {view === 'tv' && !immersive && <footer className={`${tvPadding} border-t border-rule py-4 text-sm text-quiet`}>Sample videos · Playback and device connections are simulated</footer>}
  </div>;
}
