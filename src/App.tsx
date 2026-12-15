import { useEffect } from 'react';
import { loadActiveCase } from './cases';
import { useGameStore } from './store/gameStore';
import { locales } from './locales';
import { platform } from './lib/platform';
import { EvidenceViewer } from './components/EvidenceViewer';
import { KeypadLock } from './components/KeypadLock';

const activeCase = loadActiveCase();

export default function App() {
  const {
    locale,
    activeEvidenceId,
    checkedEvidences,
    unlockedCaseIds,
    hintIndex,
    setActiveEvidence,
    unlockCase,
    revealNextHint,
    resetProgress,
  } = useGameStore();

  const t = locales[locale];
  const isUnlocked = unlockedCaseIds.includes(activeCase.id);
  const currentEvidence =
    activeCase.evidences.find((e) => e.id === activeEvidenceId) ?? activeCase.evidences[0];

  useEffect(() => {
    platform.init();
  }, []);

  return (
    <main dir={t.dir} className="mx-auto min-h-screen max-w-[520px] px-3.5 py-4 pb-12">
      <header className="mb-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.25em] text-[#dca574]">{t.brand}</span>
          <button
            type="button"
            onClick={() => resetProgress(activeCase.evidences[0].id)}
            className="text-xs text-[#a6b4bd] hover:text-[#dca574]"
          >
            {t.resetCase}
          </button>
        </div>
        <h1 className="mt-1 text-xl font-bold leading-snug">{activeCase.title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#a6b4bd]">{activeCase.hook}</p>
      </header>

      {!isUnlocked ? (
        <div className="grid gap-3.5">
          <nav className="grid grid-cols-2 gap-2">
            {activeCase.evidences.map((ev) => {
              const isActive = ev.id === currentEvidence.id;
              const isChecked = checkedEvidences.includes(ev.id);
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    platform.hapticTap();
                    setActiveEvidence(ev.id);
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    isActive
                      ? 'border-[#dca574] bg-[#dca574] text-[#1a1410]'
                      : 'border-[#33414a] bg-[#233037] text-[#f3ede2]'
                  }`}
                >
                  <span>{ev.title}</span>
                  {isChecked && !isActive && <span className="text-[10px] opacity-70">✓</span>}
                </button>
              );
            })}
          </nav>

          <EvidenceViewer key={currentEvidence.id} evidence={currentEvidence} locale={locale} />

          <KeypadLock
            lock={activeCase.lock}
            locale={locale}
            hintIndex={hintIndex}
            onUnlock={() => unlockCase(activeCase.id)}
            onRequestHint={() => revealNextHint(activeCase.lock.hints.length)}
          />
        </div>
      ) : (
        <section className="rounded-2xl border border-[#dca574]/50 bg-[#1b2429] p-6 text-center">
          <h2 className="text-lg font-bold text-[#dca574]">{activeCase.lock.unlockTitle}</h2>
          <p className="my-4 text-sm leading-loose text-[#f3ede2]">{activeCase.lock.unlockText}</p>
          <a
            href={activeCase.lock.ctaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block w-full rounded-xl bg-[#dca574] px-4 py-3 text-sm font-bold text-[#1a1410]"
          >
            {activeCase.lock.ctaLabel}
          </a>
        </section>
      )}
    </main>
  );
}