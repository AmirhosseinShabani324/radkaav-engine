import { useState } from 'react';
import type { CaseData } from '../schemas/caseSchema';
import { locales, type Locale } from '../locales';
import { platform } from '../lib/platform';
import { sound } from '../lib/sound';

interface Props {
  deduction: CaseData['deduction'];
  locale: Locale;
  soundEnabled: boolean;
  onSolved: () => void;
}

export function DeductionBoard({ deduction, locale, soundEnabled, onSolved }: Props) {
  const t = locales[locale];
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');

  const allSelected = deduction.slots.every((s) => Boolean(selections[s.id]));

  const handleSubmit = () => {
    for (const slot of deduction.slots) {
      if (selections[slot.id] !== slot.correctOptionId) {
        sound.play('error', soundEnabled);
        platform.hapticError();
        setFeedback(slot.wrongFeedback);
        return;
      }
    }
    sound.play('unlock', soundEnabled);
    platform.hapticSuccess();
    setFeedback('');
    onSolved();
  };

  return (
    <section className="grid gap-3.5 rounded-2xl border border-[#dca574]/60 bg-[#1b2429] p-4">
      <div>
        <h2 className="text-base font-bold text-[#dca574]">{deduction.title}</h2>
        <p className="mt-1 text-xs text-[#a6b4bd]">{deduction.subtitle}</p>
      </div>

      {deduction.slots.map((slot) => (
        <div key={slot.id} className="grid gap-2 rounded-xl bg-[#131c20] p-3">
          <p className="text-xs font-bold leading-relaxed text-[#f3ede2]">{slot.question}</p>
          <div className="grid gap-1.5">
            {slot.options.map((opt) => {
              const selected = selections[slot.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    sound.play('tap', soundEnabled);
                    platform.hapticTap();
                    setFeedback('');
                    setSelections((prev) => ({ ...prev, [slot.id]: opt.id }));
                  }}
                  className={`rounded-lg border px-3 py-2 text-start text-xs leading-relaxed transition ${
                    selected
                      ? 'border-[#dca574] bg-[#dca574]/20 font-bold text-[#f3ede2]'
                      : 'border-[#33414a] bg-[#1b2429] text-[#c3cfd6]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {feedback && (
        <div className="rounded-xl border-s-4 border-[#e88c84] bg-[#2a1a1f] p-3 text-xs leading-relaxed text-[#f6d5d2]">
          {feedback}
        </div>
      )}

      <button
        type="button"
        disabled={!allSelected}
        onClick={handleSubmit}
        className="w-full rounded-xl bg-[#dca574] py-3 text-sm font-bold text-[#1a1410] transition disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
      >
        {t.submitReport}
      </button>
    </section>
  );
}