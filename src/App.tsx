import { useEffect, useState } from 'react';
import { loadActiveCase } from './cases';
import { useGameStore } from './store/gameStore';
import { locales } from './locales';
import { platform } from './lib/platform';
import { sound } from './lib/sound';
import { EvidenceViewer } from './components/EvidenceViewer';
import { KeypadLock } from './components/KeypadLock';
import { DeductionBoard } from './components/DeductionBoard';

const activeCase = loadActiveCase();

function formatDuration(ms: number): string {
  const totalSec = Math.max(1, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export default function App() {
  const {
    locale,
    stage,
    activeEvidenceId,
    checkedEvidences,
    discoveredNoteIds,
    hintIndex,
    hintsUsed,
    stage2HintShown,
    soundEnabled,
    startedAt,
    completedAt,
    setActiveEvidence,
    unlockStage2,
    discoverNote,
    solveCase,
    revealNextHint,
    showStage2Hint,
    toggleSound,
    resetProgress,
  } = useGameStore();

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = locales[locale];
  const visibleEvidences = activeCase.evidences.filter((e) => e.stage <= stage);
  const currentEvidence =
    visibleEvidences.find((e) => e.id === activeEvidenceId) ?? visibleEvidences[0];

  const radkaavLine =
    stage === 1
      ? activeCase.radkaavLines.stage1
      : stage === 2
        ? activeCase.radkaavLines.stage2
        : stage === 3
          ? activeCase.radkaavLines.stage3
          : activeCase.radkaavLines.solved;

  useEffect(() => {
    platform.init();
  }, []);

  const elapsedMs = (completedAt ?? startedAt) - startedAt;
  const rank = hintsUsed === 0 ? 'کارآگاه ارشد' : hintsUsed === 1 ? 'محقق دقیق' : 'دستیار رادکاو';

  const handleCopyResult = async () => {
    const shareText = `پرونده «${activeCase.title}» رادکاو رو حل کردم!\n⏱ زمان: ${formatDuration(elapsedMs)} | 💡 راهنما: ${hintsUsed} | 🎖 رتبه: ${rank}\nتستش کن: ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(shareText);
      sound.play('discover', soundEnabled);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div dir={t.dir} className="min-h-screen border-t-4 border-[#7a2634] bg-[#11171a]">
      <main className="mx-auto max-w-[520px] px-3.5 py-4 pb-12">
        <header className="mb-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-[0.25em] text-[#dca574]">{t.brand}</span>
            <div className="flex items-center gap-3 text-xs text-[#a6b4bd]">
              <button type="button" onClick={toggleSound} className="hover:text-[#dca574]">
                {soundEnabled ? `🔊 ${t.soundOn}` : `🔇 ${t.soundOff}`}
              </button>
              <button
                type="button"
                onClick={() => resetProgress(activeCase.evidences[0].id)}
                className="hover:text-[#dca574]"
              >
                {t.resetCase}
              </button>
            </div>
          </div>
          <h1 className="mt-1 text-xl font-bold leading-snug">{activeCase.title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-[#a6b4bd]">{activeCase.hook}</p>
        </header>

        {/* نوار پیشرفت ۳ مرحله‌ای */}
        <div className="mb-3.5 grid grid-cols-3 gap-1.5 text-center text-[11px]">
          {[
            { num: 1, label: t.stage1Label },
            { num: 2, label: t.stage2Label },
            { num: 3, label: t.stage3Label },
          ].map((s) => (
            <div
              key={s.num}
              className={`rounded-lg border py-1.5 font-bold ${
                stage > s.num
                  ? 'border-[#3d6b5e] bg-[#1b302b] text-[#93d4bd]'
                  : stage === s.num
                    ? 'border-[#dca574] bg-[#2a211b] text-[#dca574]'
                    : 'border-[#273239] bg-[#161e22] text-[#6d7c85]'
              }`}
            >
              {stage > s.num ? '✓ ' : ''}
              {s.label}
            </div>
          ))}
        </div>

        {/* نوار واکنش پویا رادکاو */}
        <section className="mb-4 flex items-start gap-3 rounded-2xl border border-[#7a2634]/60 bg-[#1a181c] p-3">
          {!avatarFailed ? (
            <img
              src="./assets/radkaav-avatar.jpg"
              alt="RADKAAV"
              onError={() => setAvatarFailed(true)}
              className="h-11 w-11 shrink-0 rounded-full border border-[#dca574] object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#dca574] bg-[#7a2634] text-sm font-bold text-[#f3ede2]">
              R
            </div>
          )}
          <div className="min-w-0">
            <span className="block text-[11px] font-bold text-[#dca574]">{t.detectiveName}</span>
            <p className="mt-0.5 text-xs leading-relaxed text-[#f3ede2]">{radkaavLine}</p>
          </div>
        </section>

        {stage < 4 ? (
          <div className="grid gap-3.5">
            {stage >= 2 && (
              <div className="rounded-xl border border-[#3d6b5e] bg-[#1b302b] px-3 py-2 text-xs text-[#b8e6d5]">
                ✓ {activeCase.lock.unlockedBanner}
              </div>
            )}

            {/* میز مدارک */}
            <nav className="grid grid-cols-2 gap-2">
              {visibleEvidences.map((ev) => {
                const isActive = ev.id === currentEvidence.id;
                const isChecked = checkedEvidences.includes(ev.id);
                const isNew = ev.stage === 2 && !isChecked;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      sound.play('tap', soundEnabled);
                      platform.hapticTap();
                      setActiveEvidence(ev.id);
                    }}
                    className={`flex items-center justify-between gap-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      isActive
                        ? 'border-[#dca574] bg-[#dca574] text-[#1a1410]'
                        : 'border-[#33414a] bg-[#233037] text-[#f3ede2]'
                    }`}
                  >
                    <span className="truncate">{ev.title}</span>
                    {isNew && (
                      <span className="rounded bg-[#7a2634] px-1.5 py-0.5 text-[10px] text-[#f3ede2]">
                        {t.newBadge}
                      </span>
                    )}
                    {!isNew && isChecked && !isActive && (
                      <span className="text-[10px] opacity-70">✓</span>
                    )}
                  </button>
                );
              })}
            </nav>

            <EvidenceViewer
              key={currentEvidence.id}
              evidence={currentEvidence}
              locale={locale}
              soundEnabled={soundEnabled}
              discoveredNoteIds={discoveredNoteIds}
              onDiscoverNote={discoverNote}
            />

            {stage === 1 && (
              <KeypadLock
                lock={activeCase.lock}
                locale={locale}
                hintIndex={hintIndex}
                soundEnabled={soundEnabled}
                onUnlock={unlockStage2}
                onRequestHint={() => revealNextHint(activeCase.lock.hints.length)}
              />
            )}

            {stage === 2 && (
              <div className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-3.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.play('tap', soundEnabled);
                    showStage2Hint();
                  }}
                  className="w-full rounded-xl border border-dashed border-[#33414a] py-2 text-xs text-[#a6b4bd] hover:border-[#dca574]/60"
                >
                  {t.needHint}
                </button>
                {stage2HintShown && (
                  <p className="mt-2.5 rounded-lg border-s-4 border-[#dca574] bg-[#131c20] p-2.5 text-xs leading-relaxed text-[#f3ede2]">
                    {activeCase.stage2Hint}
                  </p>
                )}
              </div>
            )}

            {stage === 3 && (
              <DeductionBoard
                deduction={activeCase.deduction}
                locale={locale}
                soundEnabled={soundEnabled}
                onSolved={solveCase}
              />
            )}
          </div>
        ) : (
          <section className="grid gap-4 rounded-2xl border border-[#dca574]/60 bg-[#1b2429] p-5 text-center">
            <h2 className="text-lg font-bold text-[#dca574]">{activeCase.ending.title}</h2>
            <p className="text-sm leading-loose text-[#f3ede2]">{activeCase.ending.summary}</p>
            <div className="rounded-xl border border-[#7a2634] bg-[#24161a] p-3.5 text-xs leading-loose text-[#f3d9dd]">
              {activeCase.ending.cliffhanger}
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#11171a] p-3 text-xs">
              <div>
                <span className="block text-[10px] text-[#a6b4bd]">{t.solveTime}</span>
                <strong dir="ltr" className="text-[#dca574]">
                  {formatDuration(elapsedMs)}
                </strong>
              </div>
              <div>
                <span className="block text-[10px] text-[#a6b4bd]">{t.hintsUsed}</span>
                <strong className="text-[#dca574]">{hintsUsed}</strong>
              </div>
              <div>
                <span className="block text-[10px] text-[#a6b4bd]">{t.rankLabel}</span>
                <strong className="text-[#93d4bd]">{rank}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyResult}
              className="w-full rounded-xl border border-[#dca574] bg-transparent py-2.5 text-xs font-bold text-[#dca574] active:scale-95"
            >
              {copied ? t.copied : t.copyResult}
            </button>

            <a
              href={activeCase.ending.ctaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-block w-full rounded-xl bg-[#dca574] px-4 py-3 text-sm font-bold text-[#1a1410]"
            >
              {activeCase.ending.ctaLabel}
            </a>
          </section>
        )}
      </main>
    </div>
  );
}