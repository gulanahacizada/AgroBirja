import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Currency,
  ExchangeRatesData,
  FALLBACK_RATES,
  fetchLiveExchangeRates,
  convertFromAzn as convertUtil,
  formatPrice as formatUtil,
  getCurrencySymbol,
} from '../services/currencyService';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  ratesData: ExchangeRatesData;
  isLoadingRates: boolean;
  ratesError: boolean;
  refreshRates: () => Promise<void>;
  convertPrice: (amountInAzn: number | string) => number;
  formatPrice: (amountInAzn: number | string, options?: { maxDecimals?: number }) => string;
  /** AZN qiyməti seçilmiş valyutaya çevirib "1.20 ₼" formatında qaytarır */
  formatMoney: (amountInAzn: number | string, decimals?: number) => string;
  currencySymbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('agrobirja_selected_currency');
      if (saved && ['AZN', 'USD', 'EUR', 'RUB'].includes(saved)) {
        return saved as Currency;
      }
    } catch {
      // ignore
    }
    return 'AZN';
  });

  const [ratesData, setRatesData] = useState<ExchangeRatesData>(FALLBACK_RATES);
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(true);
  const [ratesError, setRatesError] = useState<boolean>(false);

  const loadRates = useCallback(async (force = false) => {
    setIsLoadingRates(true);
    try {
      const data = await fetchLiveExchangeRates(force);
      setRatesData(data);
      setRatesError(!data.isLive);
    } catch {
      setRatesError(true);
    } finally {
      setIsLoadingRates(false);
    }
  }, []);

  useEffect(() => {
    loadRates();
    // Refresh every 30 minutes in background
    const timer = setInterval(() => {
      loadRates(true);
    }, 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, [loadRates]);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('agrobirja_selected_currency', c);
    } catch {
      // ignore
    }
  };

  const convertPrice = useCallback(
    (amountInAzn: number | string) => {
      return convertUtil(amountInAzn, currency, ratesData);
    },
    [currency, ratesData]
  );

  const formatPrice = useCallback(
    (amountInAzn: number | string, options?: { maxDecimals?: number }) => {
      return formatUtil(amountInAzn, currency, ratesData, options);
    },
    [currency, ratesData]
  );

  const currencySymbol = getCurrencySymbol(currency);

  const formatMoney = useCallback(
    (amountInAzn: number | string, decimals = 2) =>
      `${convertUtil(amountInAzn, currency, ratesData).toFixed(decimals)} ${getCurrencySymbol(currency)}`,
    [currency, ratesData]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        ratesData,
        isLoadingRates,
        ratesError,
        refreshRates: () => loadRates(true),
        convertPrice,
        formatPrice,
        formatMoney,
        currencySymbol,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
