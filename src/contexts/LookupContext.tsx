import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import type { AxiosRequestConfig } from "axios";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS, STORAGE_KEYS } from "../utils/constants";
import { tr } from "../mockData/i18n";

/* ------------------------------------------------------------------ */
/*  Tiplər                                                             */
/* ------------------------------------------------------------------ */

/** Seçim siyahısının elementi (keyfiyyət, qablaşdırma, ölçü vahidi, region, kalibr) */
export interface LookupItem {
  id: number;
  name: string;
}

/** Rayon haqqında məlumat — GET EconomicRegion/{id} */
export interface RegionInfo {
  id: number;
  name: string;
  /** Seçilmiş dildə təsvir (Accept-Language-ə görə) */
  description: string | null;
  descriptionAz: string | null;
  descriptionEn: string | null;
  descriptionRu: string | null;
  /** İllik günəşli saat */
  sunshineHours: number | null;
  /** İllik yağıntı (mm) */
  precipitation: number | null;
  /** Orta illik temperatur (°C) */
  averageTemperature: number | null;
}

/** Geriyə uyğunluq üçün: region elementi */
export type EconomicRegion = LookupItem;

export type LookupKey = "qualities" | "packagings" | "units" | "regions" | "calibers";

export interface LookupState {
  items: LookupItem[];
  loading: boolean;
  error: string | null;
  /** Siyahının hansı dildə yükləndiyi (dil dəyişəndə yenidən sorğu atılır) */
  language: string | null;
}

const ENDPOINTS: Record<LookupKey, string> = {
  qualities: API_ENDPOINTS.LOOKUPS.QUALITY_LIST,
  packagings: API_ENDPOINTS.LOOKUPS.PACKAGING_LIST,
  units: API_ENDPOINTS.LOOKUPS.MEASURE_LIST,
  regions: API_ENDPOINTS.LOOKUPS.REGIONS_LIST,
  calibers: API_ENDPOINTS.LOOKUPS.CALIBER_LIST,
};

const ERROR_TEXT: Record<LookupKey, string> = {
  qualities: "Keyfiyyət siyahısını yükləmək mümkün olmadı.",
  packagings: "Qablaşdırma siyahısını yükləmək mümkün olmadı.",
  units: "Ölçü vahidlərini yükləmək mümkün olmadı.",
  regions: "İqtisadi regionları yükləmək mümkün olmadı.",
  calibers: "Kalibr siyahısını yükləmək mümkün olmadı.",
};

const EMPTY_STATE: LookupState = { items: [], loading: false, error: null, language: null };

/* ------------------------------------------------------------------ */
/*  Köməkçilər                                                         */
/* ------------------------------------------------------------------ */

const getLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || "az";
  } catch {
    return "az";
  }
};

/** Accept-Language başlığı */
const withLanguage = (language: string): AxiosRequestConfig => ({
  headers: { "Accept-Language": language },
});

/** Cavabı [{ id, name }] siyahısına çevirir (massiv, { items } və ya { data } formatları) */
const parseList = (response: unknown, key: LookupKey): LookupItem[] => {
  const wrapped = response as { items?: unknown; data?: unknown } | null;
  const list = Array.isArray(response)
    ? response
    : Array.isArray(wrapped?.items)
      ? wrapped?.items
      : Array.isArray(wrapped?.data)
        ? wrapped?.data
        : null;

  if (!Array.isArray(list)) {
    throw new Error(tr('{error} (cavab formatı düzgün deyil)', { error: tr(ERROR_TEXT[key]) }));
  }

  return list
    .map((raw) => {
      const item = raw as Record<string, unknown>;
      const id = item.id ?? item.value;
      const name = item.name ?? item.title ?? item.nameAz ?? item.label;
      if ((typeof id !== "number" && typeof id !== "string") || typeof name !== "string") return null;
      return { id: Number(id), name };
    })
    .filter((item): item is LookupItem => item !== null);
};

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface LookupContextValue {
  lookups: Record<LookupKey, LookupState>;
  /** Siyahını yükləyir (cari dildə artıq yüklənibsə yenidən sorğu atmır). force=true — mütləq yenilə */
  loadLookup: (key: LookupKey, force?: boolean) => Promise<LookupItem[]>;

  // Birbaşa sorğu funksiyaları (GET + Accept-Language)
  getQualities: () => Promise<LookupItem[]>;
  getPackagings: () => Promise<LookupItem[]>;
  getUnits: () => Promise<LookupItem[]>;
  getRegions: () => Promise<LookupItem[]>;
  /** Rayonlar həmişə azərbaycanca — xəritədəki adlarla uyğunlaşdırmaq üçün (sayt hansı dildə olsa da) */
  getRegionsAz: () => Promise<LookupItem[]>;
  getCalibers: () => Promise<LookupItem[]>;
  /** Rayon haqqında məlumat (təsvir, günəşli saat, yağıntı, temperatur) — GET EconomicRegion/{id} */
  getRegionInfo: (id: string | number) => Promise<RegionInfo>;

  // Qısa yollar
  qualities: LookupItem[];
  packagings: LookupItem[];
  units: LookupItem[];
  regions: LookupItem[];
  calibers: LookupItem[];
  loadQualities: () => Promise<LookupItem[]>;
  loadPackagings: () => Promise<LookupItem[]>;
  loadUnits: () => Promise<LookupItem[]>;
  loadRegions: () => Promise<LookupItem[]>;
  loadCalibers: () => Promise<LookupItem[]>;
}

const LookupContext = createContext<LookupContextValue | null>(null);

export const useLookup = () => {
  const context = useContext(LookupContext);
  if (!context) {
    throw new Error("useLookup must be used within a LookupProvider");
  }
  return context;
};

export const LookupProvider = ({ children }: { children: React.ReactNode }) => {
  const { get } = useApi();

  const [lookups, setLookups] = useState<Record<LookupKey, LookupState>>({
    qualities: EMPTY_STATE,
    packagings: EMPTY_STATE,
    units: EMPTY_STATE,
    regions: EMPTY_STATE,
    calibers: EMPTY_STATE,
  });

  // Hər siyahı üçün son nəticə və gedən sorğu (eyni anda təkrar sorğu atılmasın)
  const cache = useRef<Partial<Record<LookupKey, { language: string; items: LookupItem[] }>>>({});
  const pending = useRef<Partial<Record<LookupKey, { language: string; promise: Promise<LookupItem[]> }>>>({});

  const fetchList = useCallback(
    async (key: LookupKey, language: string) => parseList(await get(ENDPOINTS[key], withLanguage(language)), key),
    [get]
  );

  const loadLookup = useCallback(
    (key: LookupKey, force = false): Promise<LookupItem[]> => {
      const language = getLanguage();

      const cached = cache.current[key];
      if (!force && cached && cached.language === language) return Promise.resolve(cached.items);

      const inFlight = pending.current[key];
      if (inFlight && inFlight.language === language) return inFlight.promise;

      setLookups((prev) => ({ ...prev, [key]: { ...prev[key], loading: true, error: null } }));

      const promise = fetchList(key, language)
        .then((items) => {
          cache.current[key] = { language, items };
          setLookups((prev) => ({ ...prev, [key]: { items, loading: false, error: null, language } }));
          return items;
        })
        .catch((error: unknown) => {
          const message = error instanceof Error && error.message ? error.message : tr(ERROR_TEXT[key]);
          setLookups((prev) => ({ ...prev, [key]: { ...prev[key], loading: false, error: message } }));
          throw error instanceof Error ? error : new Error(message);
        })
        .finally(() => {
          if (pending.current[key]?.promise === promise) delete pending.current[key];
        });

      pending.current[key] = { language, promise };
      return promise;
    },
    [fetchList]
  );

  const getQualities = useCallback(() => fetchList("qualities", getLanguage()), [fetchList]);
  const getPackagings = useCallback(() => fetchList("packagings", getLanguage()), [fetchList]);
  const getUnits = useCallback(() => fetchList("units", getLanguage()), [fetchList]);
  const getRegions = useCallback(() => fetchList("regions", getLanguage()), [fetchList]);
  const getRegionsAz = useCallback(() => fetchList("regions", "az"), [fetchList]);
  const getCalibers = useCallback(() => fetchList("calibers", getLanguage()), [fetchList]);

  // Rayon məlumatı: eyni dildə eyni rayon üçün təkrar sorğu atılmır
  const regionInfoCache = useRef(new Map<string, Promise<RegionInfo>>());
  const getRegionInfo = useCallback(
    (id: string | number) => {
      const language = getLanguage();
      const key = `${language}|${id}`;
      const cached = regionInfoCache.current.get(key);
      if (cached) return cached;

      const toNumber = (value: unknown) =>
        value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
      const toText = (value: unknown) => (typeof value === "string" && value.trim() ? value : null);

      const request = get(API_ENDPOINTS.LOOKUPS.GET_INFO_REGION(String(id)), withLanguage(language))
        .then((response) => {
          const raw = (response || {}) as Record<string, unknown>;
          return {
            id: Number(raw.id ?? id),
            name: toText(raw.name) ?? "",
            description: toText(raw.description),
            descriptionAz: toText(raw.descriptionAz),
            descriptionEn: toText(raw.descriptionEn),
            descriptionRu: toText(raw.descriptionRu),
            sunshineHours: toNumber(raw.sunshineHours),
            precipitation: toNumber(raw.precipitation),
            averageTemperature: toNumber(raw.averageTemperature),
          } as RegionInfo;
        })
        .catch((error: unknown) => {
          // Uğursuz sorğu keşdə qalmasın
          regionInfoCache.current.delete(key);
          throw error;
        });
      regionInfoCache.current.set(key, request);
      return request;
    },
    [get]
  );

  const loadQualities = useCallback(() => loadLookup("qualities"), [loadLookup]);
  const loadPackagings = useCallback(() => loadLookup("packagings"), [loadLookup]);
  const loadUnits = useCallback(() => loadLookup("units"), [loadLookup]);
  const loadRegions = useCallback(() => loadLookup("regions"), [loadLookup]);
  const loadCalibers = useCallback(() => loadLookup("calibers"), [loadLookup]);

  return (
    <LookupContext.Provider
      value={{
        lookups,
        loadLookup,
        getQualities,
        getPackagings,
        getUnits,
        getRegions,
        getRegionsAz,
        getCalibers,
        getRegionInfo,
        qualities: lookups.qualities.items,
        packagings: lookups.packagings.items,
        units: lookups.units.items,
        regions: lookups.regions.items,
        calibers: lookups.calibers.items,
        loadQualities,
        loadPackagings,
        loadUnits,
        loadRegions,
        loadCalibers,
      }}
    >
      {children}
    </LookupContext.Provider>
  );
};
