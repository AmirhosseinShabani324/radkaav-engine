export type Locale = 'fa' | 'en';

export const locales = {
  fa: {
    dir: 'rtl' as const,
    brand: 'RADKAAV',
    brightnessTool: 'ابزار روشنایی',
    tooDark: 'خیلی تاریک است و خوانده نمی‌شود. اسلایدر روشنایی را بالا ببر.',
    missedCall: 'تماس بی‌پاسخ',
    wrongPin: 'رمز اشتباه است. سرنخ‌ها را دوباره بررسی کن.',
    needHint: 'نیاز به راهنمایی؟',
    resetCase: 'شروع مجدد',
    discovered: 'بررسی شد',
  },
  en: {
    dir: 'ltr' as const,
    brand: 'RADKAAV',
    brightnessTool: 'Brightness Tool',
    tooDark: 'Too dark to read. Try increasing the brightness slider.',
    missedCall: 'Missed Call',
    wrongPin: 'Wrong code. Re-examine the clues.',
    needHint: 'Need a hint?',
    resetCase: 'Restart Case',
    discovered: 'Checked',
  },
};