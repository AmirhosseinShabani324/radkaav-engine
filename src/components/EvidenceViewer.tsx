import { useState, type FormEvent } from "react";
import type { EvidenceItem, Hotspot, SearchNote } from "../schemas/caseSchema";
import { locales, type Locale } from "../locales";
import { platform } from "../lib/platform";
import { sound } from "../lib/sound";
import { clean, findNotes } from "../lib/find";

interface Props {
  evidence: EvidenceItem;
  locale: Locale;
  soundEnabled: boolean;
  discoveredNoteIds: string[];
  onDiscoverNote: (noteId: string, unlocksStage3?: boolean) => void;
}

export function EvidenceViewer({
  evidence,
  locale,
  soundEnabled,
  discoveredNoteIds,
  onDiscoverNote,
}: Props) {
  const t = locales[locale];
  const [brightness, setBrightness] = useState(100);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchNote[] | null>(null);
  const [message, setMessage] = useState("");

  switch (evidence.type) {
    case "scene_hotspot":
      return (
        <div className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          <div
            className="relative overflow-hidden rounded-xl border border-[#33414a]"
            style={{ filter: `brightness(${brightness}%)` }}
          >
            {evidence.imageUrl ? (
              <img
                src={evidence.imageUrl}
                alt={evidence.title}
                className="block w-full"
              />
            ) : (
              <div className="flex h-48 items-center justify-center bg-[#131c20] text-xs text-[#a6b4bd]">
                {evidence.title}
              </div>
            )}

            {evidence.hotspots.map((hs) => (
              <button
                key={hs.id}
                type="button"
                onClick={() => {
                  platform.hapticTap();
                  const revealed =
                    !hs.requiresBrightness ||
                    brightness >= hs.requiresBrightness;
                  sound.play(revealed ? "discover" : "tap", soundEnabled);
                  setSelectedHotspot(hs);
                }}
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[#dca574] bg-[#11171a]/90 px-2.5 py-1.5 text-xs font-medium text-[#f3ede2] shadow-lg transition active:scale-95"
              >
                ◉ {hs.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-1.5 text-xs text-[#a6b4bd]">
            <label className="flex justify-between">
              <span>{t.brightnessTool}</span>
              <span dir="ltr" className="font-bold text-[#dca574]">
                {brightness}%
              </span>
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
              <strong className="text-[#dca574]">
                {selectedHotspot.label}:{" "}
              </strong>
              {selectedHotspot.requiresBrightness &&
              brightness < selectedHotspot.requiresBrightness
                ? t.tooDark
                : selectedHotspot.note}
            </div>
          )}
        </div>
      );

    case "chat_log":
      return (
        <div className="grid max-h-[420px] gap-2.5 overflow-y-auto rounded-2xl border border-[#33414a] bg-[#141c21] p-3.5">
          {evidence.messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-xl border px-3 py-2.5 text-sm ${
                m.deleted
                  ? "border-dashed border-[#465660] bg-[#192329] italic text-[#9aa8b1]"
                  : "border-[#2c3b44] bg-[#212e36] text-[#f3ede2]"
              }`}
            >
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#dca574]">{m.sender}</span>
                <span dir="ltr" className="text-[#8e9ea8]">
                  {m.time} ✓✓
                </span>
              </div>
              <p className="m-0 text-start text-[13px] leading-relaxed">
                {m.text}
              </p>
            </div>
          ))}
        </div>
      );

    case "receipt":
      return (
        <div className="rounded-2xl border border-[#cabba4] bg-[#f2e9d8] p-4 text-[#26221c]">
          <h3 className="mb-3 border-b border-dashed border-[#9e8e78] pb-2 text-base font-bold">
            {evidence.title}
          </h3>
          <div className="grid gap-2 text-sm">
            {Object.entries(evidence.fields).map(([k, v]) => {
              const isLtrValue = /^[\d\s*+:.-]+$/.test(v.trim());
              return (
                <div
                  key={k}
                  className="flex items-start justify-between gap-3 border-b border-black/10 pb-1.5"
                >
                  <span className="shrink-0 text-xs text-[#595044]">{k}</span>
                  <strong
                    dir={isLtrValue ? "ltr" : undefined}
                    className="text-end text-xs leading-relaxed"
                  >
                    {v}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      );

    case "call_log":
      return (
        <div className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          {evidence.entries.map((c, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-[#33414a] py-2.5 text-sm last:border-0"
            >
              <span className="text-xs text-[#e88c84]">{t.missedCall}</span>
              <strong dir="ltr">{c.number}</strong>
              <span dir="ltr" className="text-xs text-[#a6b4bd]">
                {c.time}
              </span>
            </div>
          ))}
        </div>
      );

    case "access_log":
      return (
        <div className="grid gap-2 rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          {evidence.entries.map((entry, i) => (
            <div
              key={i}
              className="rounded-xl border border-[#33414a] bg-[#141d22] p-3 text-xs"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-bold text-[#f3ede2]">{entry.door}</span>
                <span
                  dir="ltr"
                  className="rounded bg-[#11171a] px-2 py-0.5 font-bold text-[#dca574]"
                >
                  {entry.time}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[#c3cfd6]">
                <span>{entry.detail}</span>
                <span className="shrink-0 font-bold text-[#dca574]">
                  {entry.actor}
                </span>
              </div>
            </div>
          ))}
          <p className="mt-1 rounded-lg bg-[#11171a] px-3 py-2 text-[11px] text-[#a6b4bd]">
            {evidence.legend}
          </p>
        </div>
      );

case "search_archive": {
      const starterChips = ["کیان", "لیلا", "سند"];

      const runSearch = (rawQuery: string) => {
        setMessage("");
        if (clean(rawQuery).replace(/\s+/g, "").length < 2) {
          setSearchResults(null);
          setMessage("حداقل دو حرف بنویس.");
          return;
        }
        const matches = findNotes(rawQuery, evidence.entries);
        setSearchResults(matches);
        sound.play(matches.length ? "discover" : "error", soundEnabled);
      };

      const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        runSearch(query);
      };

      const present = (n: SearchNote) => {
        onDiscoverNote(n.id, n.unlocksStage3);
        if (n.unlocksStage3) {
          sound.play("unlock", soundEnabled);
          setMessage("مدرک کلیدی ثبت شد. بازجویی لیلا پایین صفحه باز شد.");
          requestAnimationFrame(() =>
            document.getElementById("board")?.scrollIntoView({ behavior: "smooth", block: "start" })
          );
        } else {
          setMessage("این یادداشت سرنخ مهمی داره، اما هنوز ثابت نمی‌کنه بعد از ورود بهرام چه اتفاقی افتاد. مکانِ آخرین گزارش قفل‌ها رو بگرد.");
          sound.play("tap", soundEnabled);
        }
      };

      const savedNotes = evidence.entries.filter((n) =>
        discoveredNoteIds.includes(n.id)
      );

      return (
        <div className="grid gap-3 rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#a6b4bd]">{evidence.subtitle}</span>
            <span className="shrink-0 rounded-lg bg-[#11171a] px-2 py-1 text-[11px] text-[#dca574]">
              {evidence.entries.length} یادداشت
            </span>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              aria-label="جست‌وجوی یادداشت‌ها"
              maxLength={75}
              onChange={(e) => {
                setQuery(e.target.value);
                setMessage("");
                setSearchResults(null);
              }}
              placeholder={evidence.placeholder}
              className="min-w-0 flex-1 rounded-xl border border-[#33414a] bg-[#11171a] px-3 py-2.5 text-sm text-[#f3ede2] outline-none focus:border-[#dca574]"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-[#dca574] px-4 py-2.5 text-xs font-bold text-[#1a1410] active:scale-95"
            >
              {t.searchBtn}
            </button>
          </form>

          {/* چیپ‌های شروع بدون اسپویل برای حذف گیج‌شدن بازیکن */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#a6b4bd]">
            <span>نمونه جست‌وجو:</span>
            {starterChips.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => {
                  setQuery(word);
                  runSearch(word);
                }}
                className="rounded-lg border border-[#33414a] bg-[#11171a] px-2.5 py-1 text-[#f3ede2] hover:border-[#dca574] hover:text-[#dca574]"
              >
                {word}
              </button>
            ))}
          </div>

          {searchResults !== null && searchResults.length === 0 && (
            <p className="rounded-lg bg-[#131c20] p-3 text-xs leading-relaxed text-[#e88c84]">
              {t.noResults}
            </p>
          )}

          {searchResults && searchResults.length > 0 && (
            <div className="grid gap-2">
              {searchResults.map((note) => (
                <article
                  key={note.id}
                  className="rounded-xl border border-[#33414a] bg-[#131c20] p-3 text-sm"
                >
                  <div className="mb-1.5 flex justify-between text-[11px] text-[#dca574]">
                    <strong>{note.title}</strong>
                    <span dir="ltr">{note.timestamp}</span>
                  </div>
                  <p className="m-0 text-sm leading-7 text-[#f3ede2]">
                    {note.body}
                  </p>
                  <button
                    type="button"
                    onClick={() => present(note)}
                    className="mt-3 w-full rounded-xl bg-[#dca574] py-2 text-xs font-bold text-[#1a1410] active:scale-95"
                  >
                    انتخاب برای بازجویی
                  </button>
                </article>
              ))}
            </div>
          )}

          {message && (
            <p
              role="status"
              className="rounded-xl border border-[#574949] bg-[#141c20] p-3 text-xs leading-relaxed text-[#e5bd94]"
            >
              {message}
            </p>
          )}

          {savedNotes.length > 0 && (
            <div className="border-t border-[#33414a] pt-2.5">
              <p className="mb-2 text-[11px] font-bold text-[#a6b4bd]">
                {t.foundNotes} ({savedNotes.length}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {savedNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      sound.play("tap", soundEnabled);
                      setSearchResults([n]);
                      setMessage("");
                      setQuery("");
                    }}
                    className="rounded-lg border border-[#33414a] bg-[#11171a] px-2.5 py-1 text-[11px] text-[#dca574] hover:border-[#dca574]"
                  >
                    {n.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }
  }
}
