import React from 'react';
import { Code2, Tv, Smartphone, ShieldCheck, Layers } from 'lucide-react';
import { COLOR_TOKENS } from '../../data/mockData';

export default function HandoffPage() {
  const mappings = [
    {
      component: 'Top Navigation Bar',
      tv: 'androidx.tv.material3.TabRow + NavigationDrawer',
      phone: 'Expo Router <Tabs> bottom navigation',
      notes: 'Focus ring moves Left/Right on TV; 4 touch targets on Phone.',
    },
    {
      component: 'Hero & Continue Watching',
      tv: 'TvLazyRow + BorderedFocusableSurface',
      phone: 'FlatList horizontal/vertical cards',
      notes: '16:9 aspect ratio cards; 3% scale + 3px white outline on TV focus.',
    },
    {
      component: 'Native Video Player',
      tv: 'Media3 ExoPlayer (MP4, HLS, DASH)',
      phone: 'Remote controller via local WebSocket',
      notes: 'Full seek, audio track, subtitle & quality menus.',
    },
    {
      component: 'Embedded Web Player',
      tv: 'Sandboxed WebView with Back/Reload bar',
      phone: 'Displays "Controls depend on website" notice',
      notes: 'Never promise universal remote control for external iframes.',
    },
    {
      component: 'Pairing & Discovery',
      tv: 'NsdManager (mDNS) + QR renderer + 6-char code',
      phone: 'expo-camera QR + react-native-zeroconf',
      notes: 'Manual IP + pairing code fallback for AP-isolated routers.',
    },
    {
      component: 'Local Phone File Stream',
      tv: 'ExoPlayer consuming LAN HTTP range endpoint',
      phone: 'Embedded local HTTP server + keep-awake notice',
      notes: 'Warn user phone must remain active while streaming.',
    },
  ];

  const focusOrder = [
    { num: 1, label: 'Top Nav Pills', pos: 'top-4 left-4 w-56 h-8' },
    { num: 2, label: 'Search / Bell / Profile', pos: 'top-4 right-4 w-28 h-8' },
    { num: 3, label: 'Hero Play (Initial Focus)', pos: 'top-28 left-6 w-28 h-9 border-[#4DD6E8] bg-[#8B5CF6]/30' },
    { num: 4, label: 'Add Source / Details', pos: 'top-28 left-38 w-36 h-9' },
    { num: 5, label: 'Pair Phone QR Card', pos: 'top-16 right-4 w-28 h-28' },
    { num: 6, label: 'Continue Watching Row', pos: 'bottom-12 inset-x-4 h-12' },
    { num: 7, label: 'My Drive & Local Row', pos: 'bottom-3 inset-x-4 h-7' },
  ];

  return (
    <div className="space-y-8 pb-12">
      <header className="border-b border-white/10 pb-6">
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8] mb-2">
          Page 07 · Developer Handoff &amp; Component Annotations
        </div>
        <h1 className="font-[var(--font-display)] text-3xl font-bold text-white">
          Kotlin / Compose for TV &amp; Expo React Native
        </h1>
        <p className="text-sm text-[#B8BED5] mt-1 max-w-2xl">
          This web React prototype serves as an interactive visual and UX specification. Below are the recommended native platform mappings, focus order, and token references.
        </p>
      </header>

      {/* D-Pad Focus Wireframe */}
      <section className="rounded-2xl bg-[#11152A] border border-white/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-[#B29AFF]" /> TV 02 Home · D-Pad Focus Order (1920×1080)
          </h2>
          <span className="text-xs font-[var(--font-mono)] text-[#4DD6E8]">Safe Margin: 96px H · 54px V</span>
        </div>
        <div className="relative h-56 rounded-xl bg-[#090B18] border border-dashed border-[#4DD6E8]/45 overflow-hidden">
          {focusOrder.map((zone) => (
            <div
              key={zone.num}
              className={`absolute rounded-lg border border-white/25 bg-[#1A1F38]/85 px-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-white ${zone.pos}`}
            >
              <span className="w-4 h-4 rounded-full bg-[#8B5CF6] text-[10px] flex items-center justify-center shrink-0">
                {zone.num}
              </span>
              <span className="truncate">{zone.label}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#B8BED5]">
          Initial focus lands on <span className="text-white font-semibold">3. Hero Play</span> so users can resume in a single OK press. Press Up to reach navigation pills, Right to reach the Pair Phone QR card, and Down to step into Continue Watching.
        </p>
      </section>

      {/* Platform Component Mapping Table */}
      <section className="rounded-2xl bg-[#11152A] border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[#4DD6E8]" />
          <h2 className="font-[var(--font-display)] text-lg font-bold text-white">Component-to-Platform Mapping</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1A1F38]/70 text-[#B8BED5] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3">Component</th>
                <th className="px-5 py-3">Kotlin / Compose for TV</th>
                <th className="px-5 py-3">Expo React Native</th>
                <th className="px-5 py-3">Implementation Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {mappings.map((m) => (
                <tr key={m.component} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 font-semibold text-white">{m.component}</td>
                  <td className="px-5 py-3.5 font-[var(--font-mono)] text-[#B29AFF]">{m.tv}</td>
                  <td className="px-5 py-3.5 font-[var(--font-mono)] text-[#4DD6E8]">{m.phone}</td>
                  <td className="px-5 py-3.5 text-[#B8BED5]">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* JSON Token Export Snippet + Assets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-[#11152A] border border-white/10 p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#B29AFF]" /> Core Design Tokens (JSON)
          </h3>
          <pre className="rounded-xl bg-[#070914] border border-white/10 p-4 text-[11px] font-[var(--font-mono)] text-[#D7DBEE] overflow-x-auto leading-relaxed">
{JSON.stringify(
  Object.fromEntries(COLOR_TOKENS.map((c) => [c.token.replace('--color-sb-', ''), c.hex])),
  null,
  2
)}
          </pre>
        </section>

        <section className="rounded-2xl bg-[#11152A] border border-white/10 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#46D6A1]" /> Mocked Capabilities Disclosure
          </h3>
          <ul className="space-y-2.5 text-xs text-[#B8BED5] leading-relaxed">
            <li className="flex items-start gap-2">
              <Smartphone className="w-4 h-4 text-[#4DD6E8] shrink-0 mt-0.5" />
              <span>Local network discovery (mDNS/SSDP), pairing QR codes, and short codes (<code className="text-[#4DD6E8]">SB-4829</code>) are visual placeholders.</span>
            </li>
            <li className="flex items-start gap-2">
              <Tv className="w-4 h-4 text-[#B29AFF] shrink-0 mt-0.5" />
              <span>Playback uses original artwork and a simulated clock. Seek, buffering, speed, quality, track choices, and remote commands update the preview only; no media engine or website is loaded.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#46D6A1] shrink-0 mt-0.5" />
              <span>Google Drive entries and media URLs (<code className="text-[#4DD6E8]">example.com</code>) contain no real user accounts or copyrighted content.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#46D6A1] shrink-0 mt-0.5" />
              <span>StreamBridge sign-in, registration, reset messages, and TV codes run in browser memory. No passwords are stored, no emails are sent, and no profiles or watch history sync. Use the sample details for success; <code>offline@example.com</code> with a sample password demonstrates a connection error. The account code expires after two minutes and is separate from device pairing.</span>
            </li>
          </ul>
          <div className="rounded-xl bg-[#1A1F38] p-3.5 text-[11px] text-[#B8BED5]">
            <div className="font-semibold text-white mb-1">Generated Original Artwork Assets (public/assets/)</div>
            hero-meridian.jpg · art-citadel.jpg · art-aurora.jpg · art-arches.jpg · art-islands.jpg · art-blossom.jpg
          </div>
        </section>
      </div>
    </div>
  );
}
