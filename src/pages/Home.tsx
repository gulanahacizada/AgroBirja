import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Sun,
  CloudRain,
  ThermometerSun,
  Wheat,
  Eye,
  RotateCcw,
  ShoppingCart,
  CalendarDays,
  Info,
  Newspaper,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { useLanguage, tr } from '../mockData/i18n';
import { regionDisplayName } from '../utils/economicRegions';
import { useCurrency } from '../contexts/CurrencyContext';
import { AzerbaijanMap, MapDistrict } from '../components/AzerbaijanMap';
import { InitialsAvatar } from '../components/InitialsAvatar';
// "1000 AZN nə oldu?" və "Məhsuldarlıq statistikası" qrafikləri müvəqqəti gizlədilib
// import { HomeCharts } from '../components/HomeCharts';
import { Information, useInformation } from '../contexts/InformationContext';
import { useLookup, RegionInfo, LookupItem } from '../contexts/LookupContext';
import { getDistrictCrops } from '../mockData/districtCrops';
import { Pagination } from '../components/ui';
import { useProduct, PublicProductListItem, RegionSummaryItem } from '../contexts/ProductContext';
import {
  clampPercent,
  formatDate,
  formatQuantity,
  shortUnit,
} from '../utils/productHelpers';
import { isNotFound } from '../hooks/useApi';

const HOME_NEWS_COUNT = 4;
const HOME_PRODUCTS_COUNT = 7;
// Rayon seçilməyəndə ölkə üzrə göstərilən məhsul sayı
const HOME_SALES_DEFAULT_LIMIT = 15;
// Rayon seçiləndə cədvəldə bir səhifədə göstərilən məhsul sayı
const HOME_SALES_PAGE_SIZE = 10;

export const Home: React.FC = () => {
  const { t, language } = useLanguage();
  const { formatMoney } = useCurrency();
  const { getInformation } = useInformation();
  const { getPublicProducts, getMapList } = useProduct();
  const navigate = useNavigate();

  // Birja təklifləri (son məhsullar — GET Product)
  const [latestProducts, setLatestProducts] = useState<PublicProductListItem[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  useEffect(() => {
    let active = true;
    setProductsLoading(true);
    setProductsError('');
    getPublicProducts({ page: 1, pageSize: HOME_PRODUCTS_COUNT })
      .then((result) => {
        if (active) setLatestProducts(result.items || []);
      })
      .catch((requestError) => {
        if (active) {
          setLatestProducts([]);
          if (!isNotFound(requestError)) setProductsError(requestError instanceof Error ? requestError.message : tr('Birja təkliflərini yükləmək mümkün olmadı.'));
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getPublicProducts, language]);

  // Son xəbərlər (Xəbərlər səhifəsi ilə eyni API)
  const [latestNews, setLatestNews] = useState<Information[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState('');

  useEffect(() => {
    let active = true;
    setNewsLoading(true);
    setNewsError('');
    getInformation(1, HOME_NEWS_COUNT)
      .then((result) => {
        if (active) setLatestNews(result.items.slice(0, HOME_NEWS_COUNT));
      })
      .catch((requestError) => {
        if (active) {
          if (!isNotFound(requestError)) setNewsError(requestError instanceof Error ? requestError.message : tr('Xəbərləri yükləmək mümkün olmadı.'));
        }
      })
      .finally(() => {
        if (active) setNewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [language, getInformation]);

  // Backend-dəki rayonlar (GET EconomicRegion) — xəritədəki ərazini id ilə uyğunlaşdırmaq üçün.
  // Xəritədəki adlar azərbaycancadır, ona görə siyahı sayt hansı dildə olsa da azərbaycanca alınır.
  const { getRegionsAz } = useLookup();
  const [districts, setDistricts] = useState<LookupItem[]>([]);
  useEffect(() => {
    let active = true;
    getRegionsAz()
      .then((items) => {
        if (active) setDistricts(items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [getRegionsAz]);

  // Xəritədə seçilmiş rayon / şəhər. Xəritədə onun regionu da vurğulanır,
  // "Satışda" cədvəli isə rayon üzrə (economicRegionId = rayonun id-si) süzülür.
  const [selectedDistrict, setSelectedDistrict] = useState<MapDistrict | null>(null);

  const handleResetSelections = () => {
    setSelectedDistrict(null);
  };

  // Seçilmiş rayon haqqında məlumat: GET EconomicRegion/{id} (təsvir, günəşli saat, yağıntı, temperatur)
  const { getRegionInfo } = useLookup();
  const [regionInfo, setRegionInfo] = useState<RegionInfo | null>(null);
  const [regionInfoLoading, setRegionInfoLoading] = useState(false);
  const [regionInfoError, setRegionInfoError] = useState('');

  useEffect(() => {
    const id = selectedDistrict?.backendId;
    setRegionInfo(null);
    setRegionInfoError('');
    if (id === null || id === undefined) {
      setRegionInfoLoading(false);
      return;
    }
    let active = true;
    setRegionInfoLoading(true);
    getRegionInfo(id)
      .then((info) => active && setRegionInfo(info))
      .catch((requestError) => {
        if (active) setRegionInfoError(requestError instanceof Error ? requestError.message : tr('Rayon məlumatı yüklənmədi.'));
      })
      .finally(() => active && setRegionInfoLoading(false));
    return () => {
      active = false;
    };
  }, [selectedDistrict?.backendId, getRegionInfo, language]);

  // Təsvir: Accept-Language-ə görə gələn "description", yoxdursa seçilmiş dilin sahəsi
  const regionDescription = regionInfo
    ? regionInfo.description ||
      (language === 'en' ? regionInfo.descriptionEn : language === 'ru' ? regionInfo.descriptionRu : regionInfo.descriptionAz) ||
      regionInfo.descriptionAz
    : null;
  const hasClimate =
    Boolean(regionInfo) &&
    (regionInfo!.sunshineHours !== null || regionInfo!.precipitation !== null || regionInfo!.averageTemperature !== null);
  // Əsas aqrar məhsullar — statik (mockData/districtCrops.ts), backend adı ilə
  const districtCrops = getDistrictCrops(selectedDistrict?.fullName);
  const cropsRow = districtCrops && (
    <div className="flex items-start gap-1.5 text-slate-700 text-[11px]">
      <Wheat className="w-3.5 h-3.5 text-brand-deep shrink-0 mt-0.5" />
      <span>
        <span className="font-semibold text-slate-900">{tr('Əsas aqrar məhsullar:')}</span>{' '}
        <span className="font-medium text-brand-deep">{districtCrops.map((crop) => tr(crop)).join(', ')}</span>
      </span>
    </div>
  );

  const formatTemperature = (value: number) =>
    `${value > 0 ? '+' : ''}${value.toLocaleString('az-AZ', { maximumFractionDigits: 1 })}°C`;

  // "Satışda": GET Product/region-summary?regionid= — məhsullar üzrə şirkət sayı, min/max qiymət,
  // satışda olan həcm (backend qruplaşdırır). Rayon seçilməyibsə: bütün ölkə üzrə ilk 15 məhsul.
  const [salesSummary, setSalesSummary] = useState<RegionSummaryItem[]>([]);
  const [salesPage, setSalesPage] = useState(1);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState('');
  const districtBackendId = selectedDistrict?.backendId ?? null;
  const districtUnmatched = Boolean(selectedDistrict) && districtBackendId === null;

  useEffect(() => {
    setSalesPage(1);
  }, [selectedDistrict?.id]);

  useEffect(() => {
    if (districtUnmatched) {
      setSalesSummary([]);
      setSalesLoading(false);
      return;
    }
    let active = true;
    setSalesLoading(true);
    setSalesError('');
    getMapList(districtBackendId)
      .then((result) => {
        if (!active) return;
        setSalesSummary(districtBackendId === null ? result.items.slice(0, HOME_SALES_DEFAULT_LIMIT) : result.items);
      })
      .catch((requestError) => {
        if (!active) return;
        setSalesSummary([]);
        if (!isNotFound(requestError)) setSalesError(requestError instanceof Error ? requestError.message : tr('Satışdakı məhsulları yükləmək mümkün olmadı.'));
      })
      .finally(() => {
        if (active) setSalesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getMapList, districtBackendId, districtUnmatched, language]);

  const salesTotalPages = Math.max(1, Math.ceil(salesSummary.length / HOME_SALES_PAGE_SIZE));
  const visibleSales = districtBackendId === null
    ? salesSummary
    : salesSummary.slice((salesPage - 1) * HOME_SALES_PAGE_SIZE, salesPage * HOME_SALES_PAGE_SIZE);

  // Məhsula klik → Birja: həmin rayon (seçilibsə) və məhsul üzrə satıcılar
  const birjaLinkFor = (item?: RegionSummaryItem) => {
    const params = new URLSearchParams();
    if (districtBackendId !== null) params.set('economicRegionId', String(districtBackendId));
    if (item) {
      params.set('categoryId', String(item.productCategoryId));
      params.set('subCategoryId', String(item.productSubCategoryId));
    }
    const query = params.toString();
    return query ? `/birja?${query}` : '/birja';
  };

  return (
    <div className="bg-[#f8fafc]">
      {/* Hero */}
      <section className="bg-gradient-to-r from-brand-deep via-brand to-[#0b7c69] text-white py-7 border-b border-emerald-800/40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 text-emerald-200 text-xs font-semibold border border-emerald-400/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{t('agroBirja')}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                {tr('Kənd Təsərrüfatı Məhsullarının Elektron Birjası')}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
                {tr('Fermerlər, aqroparklar və topdansatış alıcıları üçün şəffaf qiymətləndirmə və birbaşa ticarət platforması.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Birja cədvəli */}
      <section className="bg-white py-10 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold tracking-wider uppercase mb-1">
                <TrendingUp className="w-4 h-4" />
                <span>{t('navigation.birja')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {tr('Birja təklifləri')}
              </h2>
            </div>
            <Link
              to="/birja"
              className="text-xs font-bold text-accent hover:text-accent-dark flex items-center gap-1 uppercase tracking-wider"
            >
              <span>{t('seeAll')}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap">
                    <th className="py-3.5 px-4 font-semibold">{t('salesMan')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('product')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('type')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('price')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('quantity')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('sale')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('date')}</th>
                    <th className="py-3.5 px-4 font-semibold text-center" aria-label={tr('Əməliyyat')}></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {productsLoading && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-500 text-sm">{tr('Yüklənir...')}</td>
                    </tr>
                  )}
                  {!productsLoading && latestProducts.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-500 text-sm">
                        {productsError || tr('Hələ birjada məhsul yoxdur.')}
                      </td>
                    </tr>
                  )}
                  {!productsLoading && latestProducts.map((product) => {
                    const percent = clampPercent(product.soldPercent);
                    const unit = shortUnit(product.unitName);
                    return (
                      <tr key={product.id} className="hover:bg-emerald-50/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <InitialsAvatar
                              src={product.sellerAvatarUrl}
                              name={product.sellerName}
                              className="w-9 h-9 rounded-lg"
                              textClassName="text-xs"
                            />
                            <Link
                              to={`/companyInfo/profile/${product.sellerId}`}
                              className="font-semibold text-slate-900 hover:text-brand-deep hover:underline text-xs sm:text-sm"
                            >
                              {product.sellerName}
                            </Link>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{product.productName}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">{product.typeName}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-bold text-emerald-700 font-mono">
                            {formatMoney(product.pricePerUnit)}
                          </span>
                          <span className="text-[11px] text-slate-400"> / {unit}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-slate-900 text-xs sm:text-sm">
                          {formatQuantity(product.quantity)} {unit}
                        </td>
                        <td className="py-3.5 px-4 min-w-[130px]">
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/60">
                            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${percent}%` }} />
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">{percent}%</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap font-mono">{formatDate(product.createdAt)}</td>
                        <td className="py-3.5 px-4 text-center">
                          <Link
                            to={`/birja/details/${product.id}`}
                            title={tr('Ətraflı məlumat')}
                            aria-label={tr('Ətraflı məlumat')}
                            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                            <span>{tr('Ətraflı')}</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Üzvlər bölməsi müvəqqəti gizlədilib (mockMembers) */}

      {/* Müvəqqəti gizlədilib: 1000 AZN nə oldu? və Məhsuldarlıq statistikası
      <HomeCharts />
      */}

      {/* 2. Əraziyə görə məhsuldarlıq (xəritə) və Satışda */}
      <section className="py-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Xəritə */}
            <div className="lg:col-span-5 min-w-0 bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-deep uppercase tracking-tight">
                  {t('areaProductivity')}
                </h2>
                {selectedDistrict && (
                  <button
                    type="button"
                    onClick={handleResetSelections}
                    title={tr('Seçimləri təmizlə və bütün xəritəni sıfırla')}
                    className="px-2 py-1 rounded text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>{tr('Sıfırla')}</span>
                  </button>
                )}
              </div>
              {selectedDistrict ? (
                // Seçilmiş rayon — göz önündə olsun deyə rəngli zolaq
                <div className="mb-3 flex items-center gap-2.5 pl-3 pr-3.5 py-2 rounded-md bg-emerald-50/70 border border-emerald-100 border-l-[3px] border-l-brand">
                  <MapPin className="w-4 h-4 text-brand shrink-0" />
                  <span className="min-w-0 truncate text-[13px] text-slate-500">
                    {selectedDistrict.isCity ? tr('Seçilmiş şəhər') : tr('Seçilmiş rayon')}:{' '}
                    <span className="text-[15px] font-semibold text-brand-deep">{selectedDistrict.label}</span>
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-500 mb-3 leading-snug">
                  {tr('Xəritədə rayona klikləyin —')} <strong className="text-brand-deep">«{t('onSale')}»</strong> {tr('cədvəlində həmin rayonun satışları göstəriləcək.')}
                </p>
              )}

              <AzerbaijanMap
                selectedDistrictId={selectedDistrict?.id ?? null}
                districts={districts}
                onSelectDistrict={setSelectedDistrict}
                onReset={handleResetSelections}
              />

              {/* Seçilmiş rayon: ad · aid olduğu iqtisadi region, altında rayonun təsviri (API) */}
              <div className="mt-3 text-center text-[13.5px] leading-relaxed text-slate-700 min-h-[44px]">
                {selectedDistrict ? (
                  <>
                    <span className="block text-[15px] font-semibold text-brand-deep">{selectedDistrict.label}</span>
                    <span className="block text-xs text-slate-500">{regionDisplayName(selectedDistrict.regionName)}</span>
                    {regionInfoLoading ? (
                      <span className="block mt-1 text-xs text-slate-400">{tr('Məlumat yüklənir...')}</span>
                    ) : (
                      regionDescription && (
                        <span className="block mt-1 text-xs text-slate-500">{regionDescription}</span>
                      )
                    )}
                  </>
                ) : (
                  <span className="text-slate-500">{tr('Rayon seçin')}</span>
                )}
              </div>

              {/* İqlim kartı (API: günəşli saat, yağıntı, orta temperatur) */}
              {selectedDistrict ? (
                regionInfoLoading ? (
                  <div className="mt-2.5 p-3 rounded-lg bg-emerald-50/50 border border-emerald-200 space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 animate-pulse">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className={`h-11 rounded-md bg-white/80 border border-emerald-100 ${i === 2 ? 'col-span-2 sm:col-span-1' : ''}`} />
                      ))}
                    </div>
                    {cropsRow && <div className="pt-2 border-t border-emerald-200/80">{cropsRow}</div>}
                  </div>
                ) : hasClimate && regionInfo ? (
                  <div className="mt-2.5 p-3 rounded-lg bg-emerald-50/70 border border-emerald-300 text-xs shadow-xs space-y-2">
                    <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${cropsRow ? 'pb-2 border-b border-emerald-200/80' : ''}`}>
                      <div className="flex items-center gap-1.5 bg-white/90 px-2 py-1.5 rounded-md border border-emerald-100">
                        <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-500 block leading-tight">{tr('İllik günəşli saat')}</span>
                          <strong className="text-slate-900 font-mono text-xs">
                            {regionInfo.sunshineHours !== null ? `${regionInfo.sunshineHours.toLocaleString('az-AZ')} saat/il` : '—'}
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white/90 px-2 py-1.5 rounded-md border border-emerald-100">
                        <CloudRain className="w-4 h-4 text-sky-500 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-500 block leading-tight">{tr('İllik yağıntı miqdarı')}</span>
                          <strong className="text-slate-900 font-mono text-xs">
                            {regionInfo.precipitation !== null ? `${regionInfo.precipitation.toLocaleString('az-AZ')} mm/il` : '—'}
                          </strong>
                        </div>
                      </div>
                      <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 bg-white/90 px-2 py-1.5 rounded-md border border-emerald-100">
                        <ThermometerSun className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-500 block leading-tight">{tr('Orta illik temperatur')}</span>
                          <strong className="text-slate-900 font-mono text-xs">
                            {regionInfo.averageTemperature !== null ? formatTemperature(regionInfo.averageTemperature) : '—'}
                          </strong>
                        </div>
                      </div>
                    </div>
                    {cropsRow}
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500 text-center">
                      {regionInfoError ||
                        (selectedDistrict.isCity
                          ? tr('Bu şəhər üçün iqlim məlumatı hələ əlavə edilməyib.')
                          : tr('Bu rayon üçün iqlim məlumatı hələ əlavə edilməyib.'))}
                    </div>
                    {cropsRow && <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-300">{cropsRow}</div>}
                  </div>
                )
              ) : (
                <div className="mt-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                    <span className="flex items-center gap-1">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      {tr('Ölkə üzrə günəşli saat:')} <strong className="text-slate-700 font-mono">{tr('1 900 – 2 820 saat')}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <CloudRain className="w-3.5 h-3.5 text-sky-500" />
                      {tr('İllik yağıntı:')} <strong className="text-slate-700 font-mono">200 – 1 650 mm</strong>
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-medium">{tr('Xəritədə rayona klikləyin')}</span>
                </div>
              )}
            </div>

            {/* Satışda */}
            <div className="lg:col-span-7 min-w-0 bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-deep uppercase tracking-tight">
                  {t('onSale')}
                </h2>
                <Link
                  to={birjaLinkFor()}
                  title={tr('Satışda')}
                  className="text-xs font-bold text-accent hover:text-accent-dark flex items-center gap-1 uppercase tracking-wider"
                >
                  <span>{t('seeAll')}</span>
                  <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
                </Link>
              </div>

              {/* Seçilmiş rayon — xəritədəki sətirlə eyni zərif üslubda */}
              <div
                className={`mb-3 pl-3 pr-3.5 py-2 rounded-md border flex flex-wrap items-center justify-between gap-2 ${
                  selectedDistrict
                    ? 'bg-emerald-50/70 border-emerald-100 border-l-[3px] border-l-brand'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {selectedDistrict ? (
                    <MapPin className="w-4 h-4 text-brand shrink-0" />
                  ) : (
                    <ShoppingCart className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  {selectedDistrict ? (
                    <span className="min-w-0 text-[13px] text-slate-500">
                      {/* "{name} üzrə aktiv satışlar" — sözlərin sırası dilə görə dəyişir */}
                      {tr('{name} üzrə aktiv satışlar').split('{name}').map((part, index) => (
                        <React.Fragment key={index}>
                          {index > 0 && <span className="text-[15px] font-semibold text-brand-deep">{selectedDistrict.label}</span>}
                          {part}
                        </React.Fragment>
                      ))}
                      {!salesLoading && (
                        <span className="ml-2 text-[11px] font-medium text-emerald-700 bg-white border border-emerald-100 px-2 py-0.5 rounded-full">
                          {tr('{count} məhsul', { count: salesSummary.length })}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-[13px] text-slate-500">{tr('Bütün ölkə üzrə aktiv satışlar')}</span>
                  )}
                </div>
                {selectedDistrict && (
                  <button
                    type="button"
                    onClick={handleResetSelections}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline underline-offset-2"
                  >
                    {tr('Bütün satışları göstər')}
                  </button>
                )}
              </div>

              {salesError && (
                <div className="mb-3 px-3 py-2 rounded-md bg-red-50 border border-red-200 text-xs text-red-700">{salesError}</div>
              )}

              <div className="w-full overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-400 text-[11px] font-bold border-b border-slate-100 uppercase whitespace-nowrap">
                      <th className="py-2.5 px-2">{t('product')}</th>
                      <th className="py-2.5 px-2 text-center">{tr('Şirkət sayı')}</th>
                      <th className="py-2.5 px-2">{tr('Min. qiymət')}</th>
                      <th className="py-2.5 px-2">{tr('Maks. qiymət')}</th>
                      <th className="py-2.5 px-2 text-right">{tr('Satışda olan həcm')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {salesLoading ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-slate-500">{tr('Yüklənir...')}</td>
                      </tr>
                    ) : visibleSales.length > 0 ? (
                      visibleSales.map((item) => {
                        const unit = shortUnit(item.unitName);
                        return (
                          <tr
                            key={`${item.productSubCategoryId}|${item.unitName}`}
                            onClick={() => navigate(birjaLinkFor(item))}
                            className="hover:bg-emerald-50/50 transition-colors cursor-pointer"
                            title={tr('{product} — satıcıların siyahısı (Birja)', { product: item.productName })}
                          >
                            <td className="py-2.5 px-2">
                              <Link
                                to={birjaLinkFor(item)}
                                onClick={(e) => e.stopPropagation()}
                                className="font-semibold text-slate-800 hover:text-brand hover:underline"
                              >
                                {item.productName}
                              </Link>
                              <div className="text-[10px] text-slate-400">{item.categoryName}</div>
                            </td>
                            <td className="py-2.5 px-2 text-center">
                              <span className="inline-block min-w-[1.75rem] px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-700">
                                {item.sellerCount}
                              </span>
                            </td>
                            <td className="py-2.5 px-2 font-mono font-semibold text-accent whitespace-nowrap">
                              {formatMoney(item.minPrice)} / {unit}
                            </td>
                            <td className="py-2.5 px-2 font-mono font-semibold text-[#00a884] whitespace-nowrap">
                              {formatMoney(item.maxPrice)} / {unit}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                              {formatQuantity(item.totalQuantity)} {unit}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-10 text-center">
                          <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <div className="text-sm font-semibold text-slate-600 mb-3">
                            {districtUnmatched
                              ? tr('Bu ərazi üçün məlumat tapılmadı')
                              : selectedDistrict
                                ? tr('Bu rayon üzrə aktiv satış tapılmadı')
                                : tr('Hələ aktiv satış yoxdur')}
                          </div>
                          {selectedDistrict && (
                            <button
                              type="button"
                              onClick={handleResetSelections}
                              className="px-4 py-1.5 rounded-full bg-brand hover:bg-brand-dark text-white text-xs font-semibold"
                            >
                              {tr('Bütün satışları göstər')}
                            </button>
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {districtBackendId !== null && (
                <Pagination page={salesPage} totalPages={salesTotalPages} onChange={setSalesPage} disabled={salesLoading} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Xəbərlər */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold tracking-wider uppercase mb-1">
                <Newspaper className="w-4 h-4" />
                <span>AgroBirja</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {t('navigation.news')}
              </h2>
            </div>
            <Link
              to="/news"
              title={tr('Xəbərlər')}
              className="text-xs font-bold text-accent hover:text-accent-dark flex items-center gap-1 uppercase tracking-wider"
            >
              <span>{t('seeAll')}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </Link>
          </div>

          {newsError && <div role="alert" className="text-red-600 text-center mb-5 text-sm">{newsError}</div>}
          {newsLoading && <p className="text-center text-slate-500 text-sm">{tr('Yüklənir...')}</p>}
          {!newsLoading && !newsError && latestNews.length === 0 && (
            <p className="text-center text-slate-500 text-sm">{tr('Məlumat tapılmadı.')}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {latestNews.map((news) => {
              const dateStr = new Date(news.createdAt).toLocaleDateString(language);
              return (
                <Link
                  key={news.id}
                  to={`/news/${news.id}`}
                  title={news.title}
                  className="group bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    {news.imageUrl && (
                      <img
                        src={news.imageUrl}
                        alt={news.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <span className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-2">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {dateStr}
                    </span>
                    <span className="font-bold text-slate-900 leading-snug line-clamp-3 group-hover:text-brand transition-colors">
                      {news.title}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
