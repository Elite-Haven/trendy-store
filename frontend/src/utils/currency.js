import { useSettingsStore } from '../stores/settingsStore';

export function formatPrice(amount) {
  const { settings } = useSettingsStore.getState();
  const symbol = settings?.currency_symbol || '$';
  return `${symbol}${amount}`;
}