import { useState } from 'react';
import type { CaseData } from '../schemas/caseSchema';
import { locales, type Locale } from '../locales';
import { platform } from '../lib/platform';
import { sound } from '../lib/sound';

interface Props {
  confrontation: CaseData['confrontation'];
  locale: Locale;
  soundEnabled: boolean;
  onSolved: () => void;
}

export function DeductionBoard({ confrontation, locale, soundEnabled, onSolved }: Props) {
  const t = locales[locale];
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string>('');
  const [rebuttal, setRebuttal] = useState<string>('');
  const [brokenReaction, setBrokenReaction] = useState<string>('');

  const currentRound = confrontation.rounds[roundIdx];
  const isLastRound = roundIdx === confrontation.rounds.length - 1;

  const handlePresent = () => {
    if (!selectedId) return;
    const picked = currentRound.choices.find((c) => c.id === selectedId);
    if (!picked) return;

    if (currentRound.correctChoiceIds.includes(selectedId)) {
      setRebuttal('');
      if (isLastRound) {
        sound.play('unlock', soundEnabled);
        platform.hapticSuccess();
        onSolved();
      } else {
        sound.play('discover', soundEnabled);
        platform.hapticSuccess();
        setBrokenReaction(currentRound.breakReaction);
      }
    } else {
      sound.play('error', soundEnabled);
      platform.hapticError();
      setRebuttal(picked.rebuttal ?? currentRound.defaultRebuttal);
    }
  };

  const handleNextRound = () => {
    sound.play('tap', soundEnabled);
    platform.hapticTap();
    setRoundIdx((i) => i + 1);
    setSelectedId('');
    setRebuttal('');
    setBrokenReaction('');
  };

  return (
    <section id="board" className="grid gap-3.5 rounded-2xl border border-[#7a2634] bg-[#1b181d] p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#dca574]">{confrontation.title}</h2>
        <span className="rounded-md bg-[#7a2634] px-2 py-0.5 text-[11px] font-bold text-[#f3ede2]">
          {t.roundBadge} {roundIdx + 1} / {confrontation.rounds.length}
        </span>
      </div>

      {/* ادعای زنده لیلا */}
      <div className="rounded-xl border-s-4 border-[#dca574] bg-[#13181c] p-3.5">
        <span className="block text-[11px] font-bold text-[#dca574]">
          {confrontation.speakerName}
        </span>
        <p className="mt-1 text-sm leading-7 text-[#f3ede2]">{currentRound.claim}</p>
      </div>

      {!brokenReaction ? (
        <>
          <p className="text-xs font-bold text-[#c3cfd6]">{currentRound.prompt}</p>

          <div className="grid gap-2">
            {currentRound.choices.map((choice) => {
              const isSelected = selectedId === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => {
                    sound.play('tap', soundEnabled);
                    platform.hapticTap();
                    setRebuttal('');
                    setSelectedId(choice.id);
                  }}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-start transition ${
                    isSelected
                      ? 'border-[#dca574] bg-[#dca574]/15 text-[#f3ede2]'
                      : 'border-[#33414a] bg-[#141c21] text-[#c3cfd6]'
                  }`}
                >
                  <span className="rounded bg-[#11171a] px-2 py-0.5 text-[10px] font-bold text-[#dca574]">
                    {choice.tag}
                  </span>
                  <span className="text-xs leading-relaxed">{choice.label}</span>
                </button>
              );
            })}
          </div>

          {rebuttal && (
            <div className="rounded-xl border border-[#9e3c4c] bg-[#2a171c] p-3 text-xs leading-relaxed text-[#f6d5d2]">
              {rebuttal}
            </div>
          )}

          <button
            type="button"
            disabled={!selectedId}
            onClick={handlePresent}
            className="w-full rounded-xl bg-[#dca574] py-3 text-sm font-bold text-[#1a1410] transition disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
          >
            {t.presentEvidence}
          </button>
        </>
      ) : (
        <div className="grid gap-3">
          <div className="rounded-xl border border-[#3d6b5e] bg-[#182924] p-3.5 text-sm leading-7 text-[#d7f2e8]">
            {brokenReaction}
          </div>
          <button
            type="button"
            onClick={handleNextRound}
            className="w-full rounded-xl bg-[#dca574] py-3 text-sm font-bold text-[#1a1410] active:scale-95"
          >
            {t.nextRoundBtn}
          </button>
        </div>
      )}
    </section>
  );
}