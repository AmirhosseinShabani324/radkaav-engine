import { useState } from 'react';
import { sound } from '../lib/sound';
import { platform } from '../lib/platform';

interface Props {
  caseTitle: string;
  durationText: string;
  hintsUsed: number;
  rank: string;
  soundEnabled: boolean;
}

const BUY_OPTIONS = [
  { id: 'yes', label: 'آره، می‌خرم' },
  { id: 'maybe', label: 'شاید، بستگی به حجمش داره' },
  { id: 'no', label: 'نه، نمی‌خرم' },
] as const;

export function BetaFeedbackBox({
  caseTitle,
  durationText,
  hintsUsed,
  rank,
  soundEnabled,
}: Props) {
  const [rating, setRating] = useState<number>(0);
  const [buyIntent, setBuyIntent] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [fallbackText, setFallbackText] = useState('');

  const isReady = rating > 0 && buyIntent !== '';

  const buildReport = () => {
    const buyLabel = BUY_OPTIONS.find((o) => o.id === buyIntent)?.label ?? '-';
    const cleanComment = comment.trim() || 'ندارم';
    return [
      `📋 گزارش تست بتا — ${caseTitle}`,
      `⏱ زمان: ${durationText} | 💡 راهنما: ${hintsUsed} | 🎖 رتبه: ${rank}`,
      `⭐ امتیاز لذت: ${rating} از ۵`,
      `💳 خرید نسخه کامل (۹۹ تومن): ${buyLabel}`,
      `💬 نقد و نظر: ${cleanComment}`,
    ].join('\n');
  };

  const handleCopyReport = async () => {
    if (!isReady) return;
    const report = buildReport();
    platform.hapticTap();

    try {
      await navigator.clipboard.writeText(report);
      sound.play('discover', soundEnabled);
      setCopied(true);
      setFallbackText('');
      setTimeout(() => setCopied(false), 3000);
    } catch {
      sound.play('tap', soundEnabled);
      setFallbackText(report);
    }
  };

  return (
    <section className="grid gap-3 rounded-2xl border border-[#dca574]/40 bg-[#182026] p-4 text-start">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#dca574]">گزارش کوتاه تست بتا (۲۰ ثانیه)</h3>
        <span className="rounded bg-[#26333c] px-2 py-0.5 text-[10px] text-[#a6b4bd]">
          کمک به سازنده
        </span>
      </div>
      <p className="m-0 text-xs leading-relaxed text-[#a6b4bd]">
        بی‌تعارف پرش کن، دکمه پایین رو بزن و متن کپی‌شده رو همونجا که لینک رو گرفتی بفرست.
      </p>

      {/* سوال ۱: امتیاز */}
      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-[#f3ede2]">۱. از ۱ تا ۵ چقدر حال داد؟</span>
        <div dir="ltr" className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                sound.play('tap', soundEnabled);
                setRating(num);
              }}
              className={`rounded-xl border py-2 text-sm font-bold transition ${
                rating === num
                  ? 'border-[#dca574] bg-[#dca574] text-[#1a1410]'
                  : 'border-[#33414a] bg-[#11171a] text-[#c3cfd6]'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* سوال ۲: تمایل به خرید */}
      <div className="grid gap-1.5">
        <span className="text-xs font-bold text-[#f3ede2]">
          ۲. اگه نسخه کامل این پرونده (۴۵ دقیقه، چندفصلی و عمیق‌تر) ۹۹ هزار تومن باشه می‌خری؟
        </span>
        <div className="grid gap-1.5">
          {BUY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                sound.play('tap', soundEnabled);
                setBuyIntent(opt.id);
              }}
              className={`rounded-xl border px-3 py-2 text-start text-xs transition ${
                buyIntent === opt.id
                  ? 'border-[#dca574] bg-[#dca574]/20 font-bold text-[#f3ede2]'
                  : 'border-[#33414a] bg-[#11171a] text-[#c3cfd6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* سوال ۳: نقد آزاد */}
      <div className="grid gap-1.5">
        <label htmlFor="beta-comment" className="text-xs font-bold text-[#f3ede2]">
          ۳. کجای بازی خشک، خطی یا گیج‌کننده بود؟ (بی‌تعارف بنویس)
        </label>
        <textarea
          id="beta-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="مثلاً: مرحله دوم راحت بود، یا لحن فلان بخش طبیعی نبود..."
          className="w-full resize-none rounded-xl border border-[#33414a] bg-[#11171a] p-2.5 text-xs leading-relaxed text-[#f3ede2] outline-none focus:border-[#dca574]"
        />
      </div>

      <button
        type="button"
        disabled={!isReady}
        onClick={handleCopyReport}
        className="w-full rounded-xl bg-[#dca574] py-3 text-xs font-bold text-[#1a1410] transition disabled:cursor-not-allowed disabled:opacity-40 active:scale-95"
      >
        {copied ? 'گزارش کپی شد ✓ — حالا تو چت بفرست' : 'کپی گزارش تست برای ارسال به رادکاو'}
      </button>

      {fallbackText && (
        <div className="grid gap-1">
          <span className="text-[11px] text-[#e88c84]">
            کپی خودکار در این مرورگر بسته بود؛ متن زیر رو دستی کپی کن:
          </span>
          <textarea
            readOnly
            rows={5}
            value={fallbackText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border border-[#dca574] bg-[#11171a] p-2.5 text-xs leading-relaxed text-[#f3ede2]"
          />
        </div>
      )}
    </section>
  );
}