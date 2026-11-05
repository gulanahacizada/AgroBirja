import { tr } from '../mockData/i18n';
// Valyuta məzənnələri.
// 1) Əsas mənbə: Azərbaycan Respublikası Mərkəzi Bankının (CBAR) rəsmi məzənnəsi —
//    Frankfurter API vasitəsilə (pulsuz, açar tələb etmir): https://frankfurter.dev/providers/cbar/
// 2) CBAR əlçatan olmasa: bazar məzənnəsi — open.er-api.com
// 3) Hər ikisi əlçatan olmasa: ehtiyat (son məlum) məzənnələr
// Nəticə 15 dəqiqə keşlənir.

export type Currency = 'AZN' | 'USD' | 'EUR' | 'RUB';


/** Məzənnənin mənbəyi */
export type RatesSource = 'cbar' | 'market' | 'fallback';

export interface ExchangeRatesData {
  base: string;
  lastUpdated: string;
  nextUpdate?: string;
  isLive: boolean;
  source: RatesSource;
  /** İstifadəçiyə göstərilən mənbə adı */
  sourceLabel: string;
  /** Məzənnənin aid olduğu tarix (YYYY-MM-DD, varsa) */
  rateDate?: string;
  rates: {
    AZN: number;
    USD: number;
    EUR: number;
    RUB: number;
    TRY: number;
    GBP: number;
  };
  // How many AZN is 1 unit of foreign currency
  aznPerUnit: {
    AZN: number;
    USD: number;
    EUR: number;
    RUB: number;
    TRY: number;
    GBP: number;
  };
}

export const FALLBACK_RATES: ExchangeRatesData = {
  base: 'AZN',
  lastUpdated: 'Son məlum məzənnə',
  isLive: false,
  source: 'fallback',
  sourceLabel: 'Ehtiyat məzənnə (canlı mənbə əlçatan deyil)',
  rates: {
    AZN: 1,
    USD: 0.588235,
    EUR: 0.523000,
    RUB: 49.348,
    TRY: 20.49,
    GBP: 0.448,
  },
  aznPerUnit: {
    AZN: 1,
    USD: 1.7000,
    EUR: 1.9120,
    RUB: 0.0203,
    TRY: 0.0488,
    GBP: 2.232,
  },
};

const STORAGE_KEY = 'agrobirja_currency_rates_v2';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 dəqiqə keşləmə

// Eyni anda gedən sorğunu paylaş (StrictMode effektləri iki dəfə işə salır)
let pendingRequest: Promise<ExchangeRatesData> | null = null;

export function fetchLiveExchangeRates(forceRefresh = false): Promise<ExchangeRatesData> {
  if (!pendingRequest) {
    pendingRequest = loadExchangeRates(forceRefresh).finally(() => {
      pendingRequest = null;
    });
  }
  return pendingRequest;
}

async function loadExchangeRates(forceRefresh: boolean): Promise<ExchangeRatesData> {
  // 1. Keş yoxlanışı
  if (!forceRefresh) {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.timestamp && Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.data) {
          return parsed.data as ExchangeRatesData;
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  // 2. Canlı mənbələr: əvvəl CBAR (rəsmi), sonra bazar məzənnəsi
  for (const load of [fetchCbarRates, fetchMarketRates]) {
    try {
      const result = await load();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ timestamp: Date.now(), data: result }));
      } catch {
        // ignore
      }
      return result;
    } catch (error) {
      console.warn(`Valyuta mənbəyi (${load.name}) əlçatan deyil:`, error);
    }
  }

  // 3. Ehtiyat məzənnələr
  return { ...FALLBACK_RATES };
}

type RateCode = keyof ExchangeRatesData['rates'];
const FOREIGN: Exclude<RateCode, 'AZN'>[] = ['USD', 'EUR', 'RUB', 'TRY', 'GBP'];

const pad = (n: number) => String(n).padStart(2, '0');
/** 26.10.2026 (brauzerin dil dəstəyindən asılı olmayan sabit format) */
const formatDate = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
/** 26.10.2026, 04:02 */
const formatDateTime = (value: string | number | Date) => {
  const d = new Date(value);
  return `${formatDate(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** 1 AZN = x valyuta → 1 valyuta = y AZN */
const buildData = (
  perAzn: Record<Exclude<RateCode, 'AZN'>, number>,
  meta: Pick<ExchangeRatesData, 'source' | 'sourceLabel' | 'lastUpdated' | 'nextUpdate' | 'rateDate'>
): ExchangeRatesData => {
  const rates = { AZN: 1 } as ExchangeRatesData['rates'];
  const aznPerUnit = { AZN: 1 } as ExchangeRatesData['aznPerUnit'];
  FOREIGN.forEach((code) => {
    const value = perAzn[code];
    rates[code] = value > 0 ? value : FALLBACK_RATES.rates[code];
    aznPerUnit[code] = value > 0 ? Number((1 / value).toFixed(4)) : FALLBACK_RATES.aznPerUnit[code];
  });
  return { base: 'AZN', isLive: true, rates, aznPerUnit, ...meta };
};

/**
 * Mərkəzi Bankın rəsmi məzənnəsi (Frankfurter → CBAR provayderi).
 * GET https://api.frankfurter.dev/v2/providers/cbar/rates?base=AZN&quotes=USD,EUR,...
 * Cavab: [{ date, base: "AZN", quote: "USD", rate: 0.5882 }, ...]  (1 AZN = rate quote)
 */
async function fetchCbarRates(): Promise<ExchangeRatesData> {
  const url = `https://api.frankfurter.dev/v2/providers/cbar/rates?base=AZN&quotes=${FOREIGN.join(',')}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`CBAR status: ${res.status}`);

  const json = (await res.json()) as { date?: string; base?: string; quote?: string; rate?: number }[];
  if (!Array.isArray(json) || json.length === 0) throw new Error('CBAR cavabı boşdur');

  const perAzn = {} as Record<Exclude<RateCode, 'AZN'>, number>;
  let rateDate = '';
  json.forEach((row) => {
    const code = String(row.quote || '').toUpperCase() as Exclude<RateCode, 'AZN'>;
    if (FOREIGN.includes(code) && Number(row.rate) > 0) perAzn[code] = Number(row.rate);
    if (row.date && row.date > rateDate) rateDate = row.date;
  });
  if (!perAzn.USD || !perAzn.EUR) throw new Error('CBAR cavabında USD/EUR yoxdur');

  return buildData(perAzn, {
    source: 'cbar',
    sourceLabel: tr('Azərbaycan Mərkəzi Bankı (rəsmi məzənnə)'),
    rateDate,
    lastUpdated: rateDate ? formatDate(new Date(`${rateDate}T00:00:00`)) : formatDateTime(Date.now()),
  });
}

/** Bazar məzənnəsi (open.er-api.com) — CBAR əlçatan olmayanda */
async function fetchMarketRates(): Promise<ExchangeRatesData> {
  const res = await fetch('https://open.er-api.com/v6/latest/AZN', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`API status: ${res.status}`);

  const json = await res.json();
  if (json.result !== 'success' || !json.rates) throw new Error('API cavabı uğursuz oldu');

  return buildData(
    {
      USD: json.rates.USD,
      EUR: json.rates.EUR,
      RUB: json.rates.RUB,
      TRY: json.rates.TRY,
      GBP: json.rates.GBP,
    },
    {
      source: 'market',
      sourceLabel: tr('Bazar məzənnəsi (open.er-api.com)'),
      nextUpdate: json.time_next_update_utc,
      lastUpdated: json.time_last_update_utc ? formatDateTime(json.time_last_update_utc) : formatDateTime(Date.now()),
    }
  );
}

function parseAznAmount(val: number | string): number {
  if (typeof val === 'number') return val;
  const cleaned = String(val).replace(/,/g, '').trim();
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Qiyməti AZN-dən seçilmiş valyutaya çevirir
 */
export function convertFromAzn(
  amountInAzn: number | string,
  targetCurrency: Currency,
  ratesData: ExchangeRatesData = FALLBACK_RATES
): number {
  const numericAmount = parseAznAmount(amountInAzn);
  if (targetCurrency === 'AZN') return numericAmount;
  const unitRateInAzn = ratesData.aznPerUnit[targetCurrency] || 1;
  return numericAmount / unitRateInAzn;
}

/**
 * Valyuta simvolunu qaytarır
 */
export function getCurrencySymbol(currency: Currency): string {
  switch (currency) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'RUB':
      return '₽';
    case 'AZN':
    default:
      return '₼';
  }
}

/**
 * Qiyməti formatlayır (məsələn: "340.5 ₼", "200.2 $")
 */
export function formatPrice(
  amountInAzn: number | string,
  targetCurrency: Currency,
  ratesData: ExchangeRatesData = FALLBACK_RATES,
  options?: { maxDecimals?: number }
): string {
  const converted = convertFromAzn(amountInAzn, targetCurrency, ratesData);
  const symbol = getCurrencySymbol(targetCurrency);
  const maxDecimals = options?.maxDecimals ?? (targetCurrency === 'AZN' ? 0 : 1);

  return `${converted.toLocaleString('az-AZ', {
    maximumFractionDigits: maxDecimals,
  })} ${symbol}`;
}
