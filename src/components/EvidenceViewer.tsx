import { useState } from 'react';
import type { EvidenceItem, Hotspot } from '../schemas/caseSchema';
import { locales, type Locale } from '../locales';
import { platform } from '../lib/platform';

interface Props {
  evidence: EvidenceItem;
  locale: Locale;
}

export function EvidenceViewer({ evidence, locale }: Props) {
  const t = locales[locale];
  const [brightness, setBrightness] = useState(100);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);

  switch (evidence.type) {
    case 'scene_hotspot':
      return (
        <div className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          <div
            className="relative overflow-hidden rounded-xl border border-[#33414a]"
            style={{ filter: `brightness(${brightness}%)` }}
          >
            {evidence.imageUrl ? (
              <img src={evidence.imageUrl} alt={evidence.title} className="block w-full" />
            ) : (
              <svg viewBox="0 0 400 220" className="block w-full h-auto">
                <rect width="400" height="220" fill="#182024" />
                <rect x="20" y="140" width="360" height="65" rx="6" fill="#2a211b" />
                <circle cx="112" cy="136" r="16" fill="#d9cbb8" />
                <circle cx="112" cy="136" r="11" fill="#5c3317" />
                <rect x="235" y="85" width="95" height="55" rx="3" fill="#1b1f22" />
                <text
                  x="282"
                  y="115"
                  textAnchor="middle"
                  fontSize="8"
                  fill={brightness >= 150 ? '#f4d9af' : '#1f2529'}
                >
                  رمز: تماس کیان
                </text>
              </svg>
            )}

            {evidence.hotspots.map((hs) => (
              <button
                key={hs.id}
                type="button"
                onClick={() => {
                  platform.hapticTap();
                  setSelectedHotspot(hs);
                }}
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[#dca574] bg-[#11171a]/90 px-2.5 py-1.5 text-xs font-medium text-[#f3ede2] shadow-lg active:scale-95"
              >
                ◉ {hs.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-1.5 text-xs text-[#a6b4bd]">
            <label className="flex justify-between">
              <span>{t.brightnessTool}</span>
              <span dir="ltr" className="font-bold text-[#dca574]">{brightness}%</span>
            </label>
            <input
              type="range"
              min={80}
              max={200}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-[#dca574]"
            />
          </div>

          {selectedHotspot && (
            <div className="mt-3 rounded-lg border-s-4 border-[#dca574] bg-[#131c20] p-3 text-xs leading-relaxed">
              <strong className="text-[#dca574]">{selectedHotspot.label}: </strong>
              {selectedHotspot.requiresBrightness && brightness < selectedHotspot.requiresBrightness
                ? t.tooDark
                : selectedHotspot.note}
            </div>
          )}
        </div>
      );

    case 'chat_log':
      return (
        <div className="grid gap-2.5 rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          {evidence.messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-xl bg-[#26343c] p-3 text-sm ${m.deleted ? 'italic opacity-60' : ''}`}
            >
              <div className="mb-1 flex justify-between text-[11px] text-[#dca574]">
                <span className="font-bold">{m.sender}</span>
                <span dir="ltr">{m.time}</span>
              </div>
              <p className="m-0 text-start">{m.text}</p>
            </div>
          ))}
        </div>
      );

    case 'receipt':
      return (
        <div className="rounded-2xl border border-[#cabba4] bg-[#f2e9d8] p-4 text-[#26221c]">
          <h3 className="mb-3 border-b border-dashed border-[#9e8e78] pb-2 text-base font-bold">
            {evidence.title}
          </h3>
          <div className="grid gap-2 text-sm">
            {Object.entries(evidence.fields).map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-black/10 pb-1.5">
                <span>{k}</span>
                <strong dir="ltr">{v}</strong>
              </div>
            ))}
          </div>
        </div>
      );

    case 'call_log':
      return (
        <div className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          {evidence.entries.map((c, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-[#33414a] py-2.5 text-sm last:border-0"
            >
              <span className="text-xs text-[#e88c84]">{t.missedCall}</span>
              <strong dir="ltr">{c.number}</strong>
              <span dir="ltr" className="text-xs text-[#a6b4bd]">{c.time}</span>
            </div>
          ))}
        </div>
      );
  }
}