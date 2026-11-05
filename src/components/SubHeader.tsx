import React, { useState, useEffect } from 'react';
import { DollarSign, Gem, Fuel, Wheat } from 'lucide-react';
import { mockCurrencies, mockMetals, mockEnergies, mockProductStats } from '../mockData/mockData';

// Dəyişmə istiqaməti: ▲ artım, ▼ azalma, ● sabit
const Trend: React.FC<{ value: number; before: number }> = ({ value, before }) =>
  value < before ? (
    <span className="text-red-500 text-[10px]">▼</span>
  ) : value === before ? (
    <span className="text-slate-400 text-[10px]">●</span>
  ) : (
    <span className="text-emerald-600 text-[10px]">▲</span>
  );

interface TickerItemProps {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  value: string;
  trend?: React.ReactNode;
  tooltip?: string;
}

const TickerItem: React.FC<TickerItemProps> = ({ icon: Icon, title, subtitle, value, trend, tooltip }) => (
  <div className="flex items-center gap-3 min-w-0 px-3 py-1.5" title={tooltip}>
    <span className="w-8 h-8 rounded-lg bg-emerald-50 text-brand flex items-center justify-center shrink-0">
      <Icon className="w-4 h-4" />
    </span>
    <div className="min-w-0 flex-1">
      <b className="block text-xs font-bold text-brand truncate">{title}</b>
      <small className="block text-[11px] text-slate-500 truncate">{subtitle}</small>
    </div>
    <div className="text-right shrink-0">
      <span className="block text-xs font-bold text-slate-900 font-mono whitespace-nowrap">{value} ₼</span>
      {trend}
    </div>
  </div>
);

export const SubHeader: React.FC = () => {
  const [currencyIndex, setCurrencyIndex] = useState(0);
  const [metalIndex, setMetalIndex] = useState(0);
  const [energyIndex, setEnergyIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);

  const currencies = [
    { code: 'USD', name: mockCurrencies.USD.Name, value: mockCurrencies.USD.Value, before: mockCurrencies.USD.BeforeValue },
    { code: 'RUB', name: mockCurrencies.RUB.Name, value: mockCurrencies.RUB.Value, before: mockCurrencies.RUB.BeforeValue },
    { code: 'EUR', name: mockCurrencies.EUR.Name, value: mockCurrencies.EUR.Value, before: mockCurrencies.EUR.BeforeValue }
  ];

  const metals = [
    { code: 'XAU', name: mockMetals.XAU.Name, value: mockMetals.XAU.Value, before: mockMetals.XAU.BeforeValue },
    { code: 'XAG', name: mockMetals.XAG.Name, value: mockMetals.XAG.Value, before: mockMetals.XAG.BeforeValue },
    { code: 'XPT', name: mockMetals.XPT.Name, value: mockMetals.XPT.Value, before: mockMetals.XPT.BeforeValue }
  ];

  const energies = mockEnergies;
  const products = mockProductStats;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrencyIndex(prev => (prev + 1) % currencies.length);
      setMetalIndex(prev => (prev + 1) % metals.length);
      setEnergyIndex(prev => (prev + 1) % energies.length);
      setProductIndex(prev => (prev + 1) % products.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const currentCurr = currencies[currencyIndex];
  const currentMetal = metals[metalIndex];
  const currentEnergy = energies[energyIndex];
  const currentProd = products[productIndex];

  return (
    <aside className="bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-slate-100">
          <TickerItem
            icon={DollarSign}
            title={currentCurr.code}
            subtitle={currentCurr.name}
            value={currentCurr.value.toFixed(2)}
            trend={<Trend value={currentCurr.value} before={currentCurr.before} />}
          />
          <TickerItem
            icon={Gem}
            title={currentMetal.code}
            subtitle={currentMetal.name}
            value={currentMetal.value.toFixed(2)}
            trend={<Trend value={currentMetal.value} before={currentMetal.before} />}
          />
          <TickerItem
            icon={Fuel}
            title={currentEnergy.name}
            subtitle={currentEnergy.amount}
            value={String(currentEnergy.price)}
            tooltip={`${currentEnergy.amount} ${currentEnergy.name}: ${currentEnergy.price} manat`}
            trend={
              <span className={`text-[10px] ${currentEnergy.trend === 'down' ? 'text-red-500' : 'text-emerald-600'}`}>
                {currentEnergy.trend === 'down' ? '▼' : '▲'}
              </span>
            }
          />
          <TickerItem
            icon={Wheat}
            title={currentProd.category.name}
            subtitle={`1 ${currentProd.unit.name}`}
            value={parseFloat(currentProd.min_price).toFixed(2)}
          />
        </div>
      </div>
    </aside>
  );
};
