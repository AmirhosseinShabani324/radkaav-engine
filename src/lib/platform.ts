interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export const platform = {
  init() {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
    }
  },
  hapticTap() {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
  },
  hapticSuccess() {
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
  },
  hapticError() {
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('error');
  },
};