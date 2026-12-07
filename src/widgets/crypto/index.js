import CryptoWidget from './CryptoWidget';

export default {
  id: 'crypto',
  name: 'Crypto Tickers',
  icon: 'Bitcoin',
  supportedModes: ['dashboard', 'sidebar', 'intabs', 'tabaswidget'],
  defaultSize: { w: 1, h: 2 },
  Component: CryptoWidget,
  storageKey: 'widget_crypto',
  defaultState: { coins: ['bitcoin', 'ethereum'] },
};
