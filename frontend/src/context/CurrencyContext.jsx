import { createContext, useContext } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { getCurrencySymbol } from '../utils/currencyUtils';

export const CurrencyContext = createContext('$');

export function CurrencyProvider({ children }) {
  const settings = useSettingsStore((state) => state.settings);
  const symbol = getCurrencySymbol(settings);
  
  return (
    <CurrencyContext.Provider value={symbol}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const symbol = useContext(CurrencyContext);
  return symbol;
}
