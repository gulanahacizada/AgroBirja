import React, { useState, useRef, useEffect } from 'react';
import { RefreshCw, Wifi, WifiOff, Landmark, Globe, ChevronDown } from 'lucide-react';
import { useCurrency } from '../contexts/CurrencyContext';
import { Currency } from '../services/currencyService';
import { tr } from '../mockData/i18n';

export const LiveCurrencyPopover: React.FC = () => {
  const {
    currency,
    setCurrency,
    ratesData,
    isLoadingRates,
    refreshRates,
  } = useCurrency();

  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isOfficial = ratesData.source === 'cbar';
  const isLive = ratesData.isLive;

  // 1 vahid xarici valyuta neçə manatdır (RUB və TRY üçün CBAR kimi 100 vahid göstərmirik — 1 vahid, 4 rəqəm)
  const rows: { flag: string; code: 'USD' | 'EUR' | 'RUB' | 'TRY'; name: string }[] = [
    { flag: '🇺🇸', code: 'USD', name: tr('ABŞ dolları') },
    { flag: '🇪🇺', code: 'EUR', name: tr('Avro') },
    { flag: '🇷🇺', code: 'RUB', name: tr('Rusiya rublu') },
    { flag: '🇹🇷', code: 'TRY', name: tr('Türk lirəsi') },
  ];

  return (
    <div className="relative inline-block text-left" ref={popoverRef}>
      {/* Trigger Button in Header */}
      <div className="flex items-center gap-1.5 bg-slate-100/90 hover:bg-slate-200/90 transition-colors py-1 px-2.5 rounded-lg border border-slate-200/80 cursor-pointer">
        {/* Live Pulse Indicator */}
        <span className="relative flex h-2 w-2" title={tr(ratesData.sourceLabel)}>
          {isLive && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${isLive ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
        </span>

        {/* Currency Selector Dropdown */}
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as Currency)}
          aria-label={tr('Valyuta seçin')}
          className="bg-transparent font-bold text-slate-800 focus:outline-hidden cursor-pointer text-xs"
        >
          <option value="AZN">AZN (₼)</option>
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="RUB">RUB (₽)</option>
        </select>

        {/* Live Rates Info Dropdown Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          title={tr('Valyuta məzənnələri')}
          aria-label={tr('Valyuta məzənnələrini göstər')}
          className="text-slate-500 hover:text-emerald-700 p-0.5 rounded transition-colors flex items-center gap-0.5 text-[11px]"
        >
          <span
            className={`text-[10px] font-semibold px-1 py-0.2 rounded border ${
              isOfficial
                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                : isLive
                  ? 'text-sky-700 bg-sky-50 border-sky-200'
                  : 'text-amber-700 bg-amber-50 border-amber-200'
            }`}
          >
            {isOfficial ? 'MB' : isLive ? 'API' : '—'}
          </span>
          <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-50 p-3.5 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
            <div className="flex items-center gap-1.5">
              {isOfficial ? <Landmark className="w-4 h-4 text-emerald-600" /> : <Globe className="w-4 h-4 text-emerald-600" />}
              <span className="text-xs font-bold text-slate-800">
                {isOfficial ? tr('Rəsmi valyuta məzənnələri') : tr('Valyuta məzənnələri')}
              </span>
            </div>
            <button
              onClick={() => refreshRates()}
              disabled={isLoadingRates}
              title={tr('Məzənnələri yenilə')}
              className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 rounded-md transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRates ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          </div>

          <div className="space-y-1.5">
            {rows.map((row) => (
              <div
                key={row.code}
                className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-slate-50 border border-slate-100"
                title={row.name}
              >
                <span className="text-slate-600 font-medium">{row.flag} 1 {row.code}</span>
                <span className="font-bold text-slate-900 font-mono">{ratesData.aznPerUnit[row.code].toFixed(4)} ₼</span>
              </div>
            ))}
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div className="flex items-center justify-between gap-2">
              {isLoadingRates && !isLive ? (
                <span className="flex items-center gap-1 text-slate-500 font-medium">
                  <RefreshCw className="w-3 h-3 animate-spin" /> {tr('Məzənnələr yüklənir...')}
                </span>
              ) : isLive ? (
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <Wifi className="w-3 h-3" /> {isOfficial ? tr('Rəsmi məzənnə') : tr('Canlı məzənnə')}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-amber-600 font-medium">
                  <WifiOff className="w-3 h-3" /> {tr('Canlı mənbə əlçatan deyil')}
                </span>
              )}
              <span className="text-right">{tr(ratesData.lastUpdated)}</span>
            </div>
            <div className="text-[10px] text-slate-400">{tr('Mənbə:')} {tr(ratesData.sourceLabel)}</div>
          </div>
        </div>
      )}
    </div>
  );
};
