import { useState } from 'react';
import type { CaseData } from '../schemas/caseSchema';
import { locales, type Locale } from '../locales';
import { platform } from '../lib/platform';
import { sound } from '../lib/sound';

interface Props {
  lock: CaseData['lock'];
  locale: Locale;
  hintIndex: number;
  soundEnabled: boolean;
  onUnlock: () => void;
  onRequestHint: () => void;
}

export function KeypadLock({
  lock,
  locale,
  hintIndex,
  soundEnabled,
  onUnlock,
  onRequestHint,
}: Props) {
  const t = locales[locale];
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handlePress = (key: string) => {
    platform.hapticTap();
    setError('');

    if (key === 'C') {
      sound.play('tap', soundEnabled);
      setPin('');
      return;
    }

    if (key === '✓') {
      if (pin === lock.answer) {
        sound.play('unlock', soundEnabled);
        platform.hapticSuccess();
        onUnlock();
      } else {
        sound.play('error', soundEnabled);
        platform.hapticError();
        setError(t.wrongPin);
        setPin('');
      }
      return;
    }

    if (pin.length < lock.answer.length) {
      sound.play('tap', soundEnabled);
      setPin((prev) => prev + key);
    }
  };

  return (
    <section className="rounded-2xl border border-[#33414a] bg-[#1b2429] p-4">
      <p className="mb-3 text-sm font-bold text-[#f3ede2]">{lock.prompt}</p>

      <div
        dir="ltr"
        className="mb-3 rounded-xl bg-[#11171a] py-2.5 text-center text-2xl font-bold tracking-[0.5em] text-[#dca574]"
      >
        {pin.padEnd(lock.answer.length, '•')}
      </div>

      <div dir="ltr" className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handlePress(k)}
            className={`min-h-12 rounded-xl border text-base font-bold transition active:scale-95 ${
              k === '✓'
                ? 'border-[#dca574] bg-[#dca574] text-[#1a1410]'
                : 'border-[#33414a] bg-[#233037] text-[#f3ede2] hover:border-[#dca574]/60'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-center text-xs text-[#e88c84]">{error}</p>}

      {lock.hints.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => {
              sound.play('tap', soundEnabled);
              onRequestHint();
            }}
            className="w-full rounded-xl border border-dashed border-[#33414a] py-2 text-xs text-[#a6b4bd] hover:border-[#dca574]/50"
          >
            {t.needHint}
          </button>
          {hintIndex >= 0 && (
            <div className="mt-2 rounded-lg border-s-4 border-[#dca574] bg-[#131c20] p-2.5 text-xs leading-relaxed">
              {lock.hints[hintIndex]}
            </div>
          )}
        </div>
      )}
    </section>
  );
}