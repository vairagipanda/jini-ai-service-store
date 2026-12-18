import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Currency, CURRENCY_RATES, CURRENCY_SYMBOLS } from '../types';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (priceInInr: number) => string;
  convertPrice: (priceInInr: number) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children?: ReactNode }) => {
  const [currency, setCurrency] = useState<Currency>('INR');

  const convertPrice = (priceInInr: number) => {
    return priceInInr * CURRENCY_RATES[currency];
  };

  const formatPrice = (priceInInr: number) => {
    const converted = convertPrice(priceInInr);
    return `${CURRENCY_SYMBOLS[currency]}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, convertPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within CurrencyProvider');
  return context;
};