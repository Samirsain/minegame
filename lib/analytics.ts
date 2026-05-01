export const pageView = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', 'G-F88ZHCQ3JW', {
      page_path: url,
    });
  }
};

export const event = (action: string, category: string, label: string, value?: number) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    });
  }
};

export const gameBet = (gameName: string, betAmount: number) => {
  event('game_bet', 'games', gameName, betAmount);
};

export const gameWin = (gameName: string, winAmount: number) => {
  event('game_win', 'games', gameName, winAmount);
};

export const gameLoss = (gameName: string, lossAmount: number) => {
  event('game_loss', 'games', gameName, lossAmount);
};

export const userRegistration = (userId: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'sign_up', {
      method: 'registration',
    });
    window.gtag('config', 'G-F88ZHCQ3JW', {
      user_id: userId,
    });
  }
};

export const userWithdrawal = (amount: number) => {
  event('withdrawal', 'wallet', 'withdraw', amount);
};

declare global {
  interface Window {
    gtag: any;
    dataLayer: any;
  }
}
