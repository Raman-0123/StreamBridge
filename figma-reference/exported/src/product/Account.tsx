import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Eye, EyeOff, HardDrive, LoaderCircle, LockKeyhole, Mail, Monitor, Smartphone, UserRound } from 'lucide-react';
import QrPlaceholder from '../components/shared/QrPlaceholder';
import { sample, samplePassword, sampleProfile, type Product } from './model';
import { Art, Button, field, Line, Notice, Title } from './ui';
import type { PhoneScreenId } from '../types/appState';

const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type FormMode = 'sign-in' | 'sign-up' | 'reset-password';
const accountBenefit = 'An account could sync your library, connected devices and watch progress in the future. You can watch your own videos without one.';

export function AccountForm({ app, mode, phone, back }: {app: Product; mode: FormMode; phone: boolean; back: () => void}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<{field: 'email' | 'password' | 'form'; text: string} | null>(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const message = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (success) message.current?.focus(); }, [success]);
  const reset = mode === 'reset-password';
  const create = mode === 'sign-up';
  const done = () => phone ? app.phoneGo(reset ? 'sign-in' : 'home') : app.tvGo('home');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!emailFormat.test(email.trim())) {setError({field:'email',text:'Enter an email address like alex@example.com.'});return;}
    if (!reset && password.length < 8) {setError({field:'password',text:'Enter a password with at least 8 characters.'});return;}
    setError(null);setBusy(true);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      setPassword('');
      if (email.trim().toLowerCase() === 'offline@example.com') {setError({field:'form',text:'We couldn’t connect. Check your connection and try again.'});return;}
      if (!create && !reset && (email.trim().toLowerCase() !== sampleProfile.email || password !== samplePassword)) {
        setError({field:'form',text:'The email and password didn’t match. Use the sample sign-in to try again.'});return;
      }
      if (!reset) app.setProfile(create ? {name:name.trim() || 'StreamBridge member',email:email.trim()} : sampleProfile);
      setSuccess(true);
    }, 650);
  };
  if (success) return <div className="max-w-lg rounded-2xl bg-panel p-6 sm:p-8">
    <span className="mb-4 grid size-12 place-items-center rounded-full bg-raised text-good">{reset ? <Mail/> : <Check/>}</span>
    <h1 ref={message} tabIndex={-1} className="text-3xl font-semibold tracking-tight">{reset ? 'Check your inbox' : create ? 'Your profile is ready' : 'You’re signed in'}</h1>
    <p className="my-3 text-base text-quiet">{reset ? 'In a live account, a reset link would arrive if this email matches an account. No email was sent here.' : `Welcome, ${app.profile?.name || sampleProfile.name}. Your TV pairing and Drive connection haven’t changed.`}</p>
    <Button data-tv-start onClick={done}>{reset ? 'Back to sign in' : 'Continue to home'}<ArrowRight/></Button>
  </div>;
  return <div className="max-w-lg">
    <Title title={reset ? 'Reset your password' : create ? 'Create an account' : 'Sign in to StreamBridge'} subtitle={reset ? 'Enter the email you used for your StreamBridge account.' : create ? 'Create an optional profile for StreamBridge.' : 'Your StreamBridge account is separate from Google Drive and phone pairing.'} back={back}/>
    <form noValidate onSubmit={submit} className="space-y-4" aria-busy={busy}>
      {create && <label className="block space-y-1.5 text-sm font-semibold">Name <span className="font-normal text-quiet">(optional)</span><input className={`${field} block`} autoComplete="off" value={name} onChange={e => setName(e.target.value)} maxLength={70}/></label>}
      <label className="block space-y-1.5 text-sm font-semibold">Email address<input data-tv-start className={`${field} block`} type="email" inputMode="email" autoComplete="off" value={email} aria-invalid={error?.field === 'email'} aria-describedby={error?.field === 'email' ? 'account-feedback' : undefined} placeholder="alex@example.com" onChange={e => {setEmail(e.target.value);setError(null);}}/></label>
      {!reset && <div className="space-y-1.5"><label htmlFor="account-password" className="block text-sm font-semibold">Password</label><div className="flex gap-2"><input id="account-password" className={`${field} min-w-0`} type={visible ? 'text' : 'password'} autoComplete="off" value={password} aria-invalid={error?.field === 'password'} aria-describedby={error?.field === 'password' ? 'account-feedback' : undefined} onChange={e => {setPassword(e.target.value);setError(null);}}/><Button type="button" variant="secondary" className="size-12 shrink-0 px-0" aria-label="Show password" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff/> : <Eye/>}</Button></div>{create && <p className="text-sm text-quiet">Use at least 8 characters.</p>}</div>}
      {error && <div id="account-feedback"><Notice error>{error.text}</Notice></div>}
      {phone && !reset && !create && <Button type="button" variant="quiet" className="px-1 text-accent" onClick={() => app.phoneGo('reset-password')}>Forgot password?</Button>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={busy}>{busy && <LoaderCircle className="animate-spin"/>}{busy ? 'One moment…' : reset ? 'Send reset link' : create ? 'Create account' : 'Sign in'}</Button>
        <Button type="button" variant="secondary" disabled={busy} onClick={() => {setEmail(sampleProfile.email);setName(sampleProfile.name);setPassword(reset ? '' : samplePassword);setError(null);}}>Use sample details</Button>
      </div>
      <p className="text-sm leading-relaxed text-quiet">Sample account only. Don’t enter your real password.</p>
    </form>
    {phone && <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-rule pt-3 text-sm text-quiet">{mode === 'sign-in' ? 'New to StreamBridge?' : ''}<Button variant="quiet" className="px-2 text-accent" onClick={() => app.phoneGo(mode === 'sign-in' ? 'sign-up' : 'sign-in')}>{mode === 'sign-in' ? 'Create an account' : 'Back to sign in'}</Button></div>}
  </div>;
}

export function ProfilePanel({ app, phone, back }: {app: Product; phone: boolean; back: () => void}) {
  const [signOut, setSignOut] = useState(false);
  return <div className="max-w-2xl"><Title title="StreamBridge account" back={back}/>
    <div className="rounded-2xl bg-panel p-5 sm:p-7">
      <div className="flex items-center gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-raised text-accent"><UserRound/></span><div className="min-w-0"><h2 className="break-words text-xl font-semibold">{app.profile?.name || 'Watching as a guest'}</h2><p className="break-all text-sm text-quiet">{app.profile?.email || 'No account needed for local playback'}</p></div></div>
      <p className="mt-4 max-w-lg text-base text-quiet">{accountBenefit}</p>
      {!app.profile ? <Button data-tv-start className="mt-4" onClick={() => {
        if (phone) app.phoneGo('sign-in'); else {app.newAccountCode();app.tvGo('account-code');}
      }}>Sign in <ArrowRight/></Button> : signOut ? <div className="mt-4 flex flex-wrap items-center gap-2"><Button onClick={() => {app.setProfile(null);setSignOut(false);app.notice('Signed out');}}>Confirm sign out</Button><Button variant="quiet" onClick={() => setSignOut(false)}>Cancel</Button></div> : <Button className="mt-4" variant="secondary" onClick={() => setSignOut(true)}>Sign out</Button>}
    </div>
    <h2 className="mt-7 text-lg font-semibold">Connected services</h2>
    <p className="mt-1 text-sm text-quiet">These connections are managed separately from your account.</p>
    <Line icon={<HardDrive/>} title="Google Drive" detail={app.drive === 'on' ? 'Sample Drive connected' : 'Not connected'} action={() => phone ? app.phoneGo('drive') : app.tvGo('drive')}/>
    <Line icon={<Monitor/>} title="TV and phone pairing" detail={app.device?.name || 'Not connected'} action={() => phone ? app.phoneGo('discover') : app.tvGo('pair-phone')}/>
  </div>;
}

export function TvAccountCode({app, toPhone, back}: {app: Product; toPhone: () => void; back: () => void}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {const timer = window.setInterval(() => setNow(Date.now()), 1000);return () => clearInterval(timer);}, []);
  const seconds = Math.max(0, Math.ceil(((app.accountCode?.expires || 0)-now)/1000));
  const expired = !seconds;
  if (app.profile) return <div className="max-w-2xl rounded-2xl bg-panel p-8"><Check className="mb-4 size-9 text-good"/><h1 className="text-4xl font-semibold tracking-tight">You’re signed in</h1><p className="my-4 text-lg text-quiet">Welcome, {app.profile.name}.</p><Button data-tv-start onClick={() => {app.setAccountCode(null);app.tvGo('home');}}>Continue to home <ArrowRight/></Button></div>;
  return <div className="grid max-w-6xl items-center gap-8 md:grid-cols-[1.1fr_1fr] lg:gap-16">
    <div><Title title="Sign in on your phone" subtitle="Open StreamBridge on your phone and confirm the code shown here." back={back}/>
      <div className="flex flex-wrap gap-3"><Button data-tv-start disabled={expired} onClick={() => {app.phoneGo('approve-tv');toPhone();}}><Smartphone/> Open phone view</Button><Button variant="secondary" onClick={() => app.tvGo('account-entry')}>Enter email on TV</Button></div>
      <Button className="mt-4" variant="quiet" onClick={() => {app.setAccountCode(null);app.tvGo('home');}}>Continue as guest</Button>
    </div>
    <div className="rounded-2xl bg-panel p-6 text-center sm:p-8">
      {expired ? <><h2 className="text-2xl font-semibold">This code has expired</h2><p className="my-3 text-base text-quiet">Get a new code and try again on your phone.</p><Button data-tv-start onClick={app.newAccountCode}>Get a new code</Button></> : <>
        <QrPlaceholder size={168}/><p className="mt-2 text-sm text-quiet">Sample QR code · not scannable</p>
        <p className="mt-4 text-3xl font-semibold tracking-[.23em] tabular-nums lg:text-5xl">{app.accountCode?.pin}</p>
        <p role="status" className="mt-3 text-base text-quiet">Waiting for confirmation on your phone</p><p className="mt-1 text-sm tabular-nums text-quiet">Expires in {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</p>
      </>}
    </div>
  </div>;
}

function ApproveTv({app, toTv}: {app: Product; toTv: () => void}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  return <><Title title={done ? 'TV signed in' : 'Confirm TV sign-in'} subtitle={done ? 'You can return to the TV and continue watching.' : 'Enter the account code shown on your TV. This won’t pair your phone or connect Google Drive.'} back={() => app.phoneGo(done ? 'home' : 'account')}/>
    {done ? <Button onClick={toTv}>Return to TV <ArrowRight/></Button> : <form className="space-y-4" onSubmit={e => {
      e.preventDefault(); const request = app.accountCode;
      if (!request || request.expires <= Date.now()) {setError('That code expired. Return to your TV and get a new code.');return;}
      if (pin.trim() !== request.pin) {setError('That code doesn’t match. Check what’s shown on the TV.');return;}
      app.setProfile(app.profile || sampleProfile);setDone(true);
    }}><label className="block space-y-2 text-sm font-semibold">TV account code<input className={`${field} block tracking-widest`} inputMode="numeric" maxLength={6} value={pin} aria-invalid={!!error} onChange={e => {setPin(e.target.value.replace(/\D/g,''));setError('');}}/></label>
      {error && <Notice error>{error}</Notice>}<div className="flex flex-wrap gap-2"><Button type="submit">Confirm sign-in</Button>{app.accountCode && <Button type="button" variant="secondary" onClick={() => {setPin(app.accountCode?.pin || '');setError('');}}>Use sample code</Button>}<Button type="button" variant="quiet" onClick={toTv}>Return to TV</Button></div>
    </form>}
  </>;
}
export const accountPhoneScreens: PhoneScreenId[] = ['welcome','account','sign-in','sign-up','reset-password','approve-tv'];
export function PhoneAccount({app, toTv}: {app: Product; toTv: () => void}) {
  if (app.phone === 'welcome') return <>
    <div className="relative mb-6 overflow-hidden rounded-2xl"><Art src={sample[0].image} className="aspect-[1.7] w-full"/><div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent"/><span className="absolute bottom-4 left-4 rounded-full bg-black/65 px-3 py-1 text-sm font-semibold text-white">Your videos, on your TV</span></div>
    <Title title="Make it your movie night." subtitle="Send your own videos to the big screen and use your phone as a remote."/>
    <div className="grid gap-2"><Button onClick={() => app.phoneGo('sign-in')}>Get started <ArrowRight/></Button><Button variant="secondary" onClick={() => app.phoneGo('home')}>Continue as guest</Button></div><p className="mt-4 text-sm leading-relaxed text-quiet">{accountBenefit}</p>
  </>;
  if (app.phone === 'account') return <ProfilePanel app={app} phone back={() => app.phoneGo('settings')}/>;
  if (app.phone === 'approve-tv') return <ApproveTv app={app} toTv={toTv}/>;
  const mode = app.phone as FormMode;
  return <AccountForm key={mode} app={app} mode={mode} phone back={() => app.phoneGo(mode === 'sign-in' ? 'welcome' : 'sign-in')}/>;
}
export function TvWelcome({app}: {app: Product}) {
  return <div className="relative isolate grid min-h-[min(720px,82svh)] items-end overflow-hidden bg-[#17191c] text-[#f6f1e8] [--app-accent:#dbc8f8]">
    <Art src={sample[0].image} className="absolute inset-0 -z-20 h-full w-full"/>
    <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#111216f5,#111216ad_40%,#11121615),linear-gradient(0deg,#111216e8,transparent_65%)]"/>
    <div className="px-[6vw] py-12 sm:py-16 lg:py-20"><p className="mb-4 text-sm font-semibold tracking-[.2em] text-[#f2d8aa] uppercase">Welcome to StreamBridge</p><h1 className="max-w-3xl text-[clamp(2.8rem,7vw,7rem)] font-semibold leading-[.99] tracking-[-.075em]">Your videos,<br/>on your TV.</h1>
    <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#e5ded5] sm:text-xl">Watch files and links you already have. No account is needed to get started.</p>
    <div className="mt-7 flex flex-wrap gap-3"><Button data-tv-start variant="hero" className="min-h-14 sm:text-lg" onClick={() => app.tvGo('home')}>Continue as guest <ArrowRight/></Button><Button variant="glass" className="min-h-14 sm:text-lg" onClick={() => {app.newAccountCode();app.tvGo('account-code');}}><LockKeyhole/> Sign in</Button></div>
    </div>
  </div>;
}
