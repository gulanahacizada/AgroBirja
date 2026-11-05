import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, DollarSign, Loader2, X } from 'lucide-react';
import {
  PageContainer,
  Pagination,
  ProgressBar,
  Alert,
  inputClass,
  btnPrimary,
  btnOutline,
  cardClass,
} from '../components/ui';
import { useLanguage, tr } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';
import { LookupSelect } from '../components/LookupSelect';
import { InitialsAvatar } from '../components/InitialsAvatar';
import {
  useProduct,
  PublicProductFilters,
  PublicProductListItem,
} from '../contexts/ProductContext';
import { useProductCategoryOptions, optionsPlaceholder } from '../hooks/useProductCategoryOptions';
import {
  clampPercent,
  formatDate,
  formatQuantity,
  productImage,
  shortUnit,
} from '../utils/productHelpers';
import { isNotFound } from '../hooks/useApi';

const PAGE_SIZE_OPTIONS = [15, 30, 50, 80, 100];
const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];

/** URL-dəki ?page= və ?pageSize= dəyərlərini yoxlayıb oxuyur */
const readPage = (value: string | null) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : 1;
};
const readPageSize = (value: string | null) => {
  const n = Number(value);
  return PAGE_SIZE_OPTIONS.includes(n) ? n : DEFAULT_PAGE_SIZE;
};

interface FilterState {
  categoryId: string;
  subCategoryId: string;
  productTypeId: string;
  economicRegionId: string;
  dateFrom: string;
  dateTo: string;
}

const EMPTY_FILTERS: FilterState = {
  categoryId: '',
  subCategoryId: '',
  productTypeId: '',
  economicRegionId: '',
  dateFrom: '',
  dateTo: '',
};

export const Birja: React.FC = () => {
  const { t, language } = useLanguage();
  const { formatMoney } = useCurrency();
  const { getPublicProducts } = useProduct();
  const [searchParams, setSearchParams] = useSearchParams();
  const sellerId = searchParams.get('sellerId') || '';


  // Formdakı (hələ tətbiq olunmamış) və tətbiq olunmuş filtrlər
  // Ana səhifədən gələndə (?economicRegionId=&categoryId=&subCategoryId=) filtrlər hazır seçilir:
  // xəritədə seçilmiş rayon və "Satışda" cədvəlində kliklənmiş məhsul
  const initialFilters: FilterState = {
    ...EMPTY_FILTERS,
    economicRegionId: searchParams.get('economicRegionId') || '',
    categoryId: searchParams.get('categoryId') || '',
    subCategoryId: searchParams.get('categoryId') ? searchParams.get('subCategoryId') || '' : '',
  };
  const [draft, setDraft] = useState<FilterState>(initialFilters);
  const [applied, setApplied] = useState<FilterState>(initialFilters);
  // Səhifə və səhifə ölçüsü URL-də saxlanılır (?page=2&pageSize=20):
  // səhifə yeniləndikdə, link paylaşıldıqda və "Geri" düyməsində eyni səhifə açılır
  const currentPage = readPage(searchParams.get('page'));
  const pageSize = readPageSize(searchParams.get('pageSize'));

  const updatePaging = useCallback(
    (page: number, size: number = pageSize, replace = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (page > 1) next.set('page', String(page));
          else next.delete('page');
          if (size !== DEFAULT_PAGE_SIZE) next.set('pageSize', String(size));
          else next.delete('pageSize');
          return next;
        },
        { replace }
      );
    },
    [pageSize, setSearchParams]
  );
  const setCurrentPage = useCallback((page: number) => updatePaging(page, pageSize, true), [updatePaging, pageSize]);

  const [products, setProducts] = useState<PublicProductListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const tableRef = useRef<HTMLDivElement>(null);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const requestId = useRef(0);


  const fetchProducts = useCallback(() => {
    const id = ++requestId.current;
    const filters: PublicProductFilters = {
      ...applied,
      sellerId: sellerId || undefined,
      page: currentPage,
      pageSize,
    };
    setListLoading(true);
    setListError('');
    getPublicProducts(filters)
      .then((result) => {
        if (id !== requestId.current) return;
        const pages = Math.max(1, result.totalPages || 1);
        // URL-də mövcud olmayan səhifə (məs. ?page=99) — sonuncu səhifəyə keç
        if (currentPage > pages && (result.totalCount || 0) > 0) {
          updatePaging(pages, pageSize, true);
          return;
        }
        setProducts(result.items || []);
        setTotalPages(pages);
        setTotalCount(result.totalCount || 0);
      })
      .catch((error: unknown) => {
        if (id !== requestId.current) return;
        setProducts([]);
        setTotalPages(1);
        setTotalCount(0);
        // 404 — filtrə uyğun məhsul yoxdur: xəta yox, boş cədvəl göstərilir
        if (!isNotFound(error)) setListError(error instanceof Error ? error.message : tr('Məhsullar yüklənmədi.'));
      })
      .finally(() => {
        if (id === requestId.current) setListLoading(false);
      });
  }, [applied, sellerId, currentPage, pageSize, getPublicProducts, updatePaging, language]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Səhifə dəyişəndə cədvəlin başına qayıt (cədvəlin yuxarısı ekrandan çıxıbsa)
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const top = tableRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) {
      tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePageSizeChange = (size: number) => {
    updatePaging(1, size, true);
  };

  const setDraftField = (field: keyof FilterState, value: string) => {
    setDraft((prev) => {
      const next = { ...prev, [field]: value };
      // Kaskad: kateqoriya dəyişəndə alt seçimlər sıfırlanır
      if (field === 'categoryId') {
        next.subCategoryId = '';
        next.productTypeId = '';
      }
      if (field === 'subCategoryId') next.productTypeId = '';
      return next;
    });
  };

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    setApplied({ ...draft });
  };

  const handleReset = () => {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setCurrentPage(1);
  };

  const clearSeller = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('sellerId');
    next.delete('page');
    setSearchParams(next);
  };

  // Kateqoriya → məhsul (alt kateqoriya) → növ seçimləri API-dən
  const { categories, subCategories, types: productTypes } = useProductCategoryOptions(
    draft.categoryId,
    draft.subCategoryId,
    true
  );

  const sellerName = sellerId ? products.find((p) => String(p.sellerId) === sellerId)?.sellerName : '';
  return (
    <>
      <PageContainer className="py-8 space-y-5">
        {/* Səhifə başlığı (dizayndakı kimi, "Yeni lot yerləşdir" düyməsi olmadan) */}
        <div className={`${cardClass} p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6`}>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              <DollarSign className="w-4 h-4" />
              <span>{tr('Elektron Əmtəə Alqı-Satqı Platforması')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight m-0">{tr('Kənd Təsərrüfatı Birjası')}</h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed m-0">
              {tr('Azərbaycan fermerləri və aqrokomplekslərinin birbaşa satış kotirovkaları. Bütün partiyalar mənşə və keyfiyyət sertifikatları ilə təmin olunmuşdur.')}
            </p>
          </div>
        </div>

        {/* Süzgəc */}
        <form onSubmit={handleFilter} className={`${cardClass} p-5 space-y-3`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
            <select value={draft.categoryId} onChange={(e) => setDraftField('categoryId', e.target.value)} className={inputClass} aria-label={t('select.category')}>
              <option value="">{optionsPlaceholder(categories, t('select.category'))}</option>
              {categories.items.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={draft.subCategoryId}
              onChange={(e) => setDraftField('subCategoryId', e.target.value)}
              className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
              aria-label={tr('Məhsul seçin')}
              disabled={!draft.categoryId}
              title={!draft.categoryId ? tr('Əvvəlcə kateqoriya seçin') : undefined}
            >
              <option value="">{optionsPlaceholder(subCategories, tr('Məhsul seçin'), !draft.categoryId && tr('Əvvəlcə kateqoriya seçin'))}</option>
              {subCategories.items.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select value={draft.productTypeId} onChange={(e) => setDraftField('productTypeId', e.target.value)} className={inputClass} aria-label={t('select.kind')}>
              <option value="">{optionsPlaceholder(productTypes, t('select.kind'))}</option>
              {productTypes.items.map((pt) => (
                <option key={pt.id} value={pt.id}>{pt.name}</option>
              ))}
            </select>
            <LookupSelect
              lookup="regions"
              searchable
              searchPlaceholder={tr('Rayon axtar...')}
              value={draft.economicRegionId}
              onChange={(value) => setDraftField('economicRegionId', value)}
              className={inputClass}
              placeholder={tr('Rayon seçin')}
              aria-label={tr('Rayon seçin')}
            />
            <input type="date" value={draft.dateFrom} onChange={(e) => setDraftField('dateFrom', e.target.value)} className={inputClass} aria-label={tr('Başlanğıc tarix')} />
            <input type="date" value={draft.dateTo} min={draft.dateFrom || undefined} onChange={(e) => setDraftField('dateTo', e.target.value)} className={inputClass} aria-label={tr('Son tarix')} />
            <div className="col-span-2 grid grid-cols-2 gap-2">
              <button type="submit" className={`${btnPrimary} px-3 text-xs whitespace-nowrap`}>
                {t('button.filter')}
              </button>
              <button type="button" onClick={handleReset} className={`${btnOutline} px-3 text-xs whitespace-nowrap`}>
                {t('button.reset')}
              </button>
            </div>
          </div>
          {sellerId && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">{tr('Satıcı:')}</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                {sellerName || `#${sellerId}`}
                <button type="button" onClick={clearSeller} aria-label={tr('Satıcı filtrini sil')} className="hover:text-accent">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            </div>
          )}
        </form>

        {listError && <Alert tone="error">{listError}</Alert>}

        {/* Cədvəl */}
        <div ref={tableRef} className={`${cardClass} overflow-hidden scroll-mt-4`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap">
                  <th className="py-3.5 px-4 font-semibold">{t('salesMan')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('product')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('type')}</th>
                  <th className="py-3.5 px-4 font-semibold">{tr('Rayon')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('price')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('quantity')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('sale')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('date')}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{tr('Əməliyyat')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {listLoading && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-500">
                      <Loader2 className="w-5 h-5 animate-spin inline-block mr-2 text-brand" />
                      {tr('Yüklənir...')}
                    </td>
                  </tr>
                )}
                {!listLoading && products.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-500">{tr('Seçilmiş filtrlərə uyğun məhsul tapılmadı.')}</td>
                  </tr>
                )}
                {!listLoading && products.map((product) => {
                  const percent = clampPercent(product.soldPercent);
                  const unit = shortUnit(product.unitName);
                  return (
                    <tr key={product.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <Link
                            to={`/birja/details/${product.id}`}
                            title={tr('Məhsula bax')}
                            className="w-9 h-9 rounded-lg overflow-hidden shrink-0"
                          >
                            <InitialsAvatar
                              src={product.imageUrl ? productImage(product.imageUrl) : product.sellerAvatarUrl}
                              name={product.sellerName}
                              className="w-full h-full rounded-lg"
                              textClassName="text-xs"
                            />
                          </Link>
                          <Link
                            to={`/companyInfo/profile/${product.sellerId}`}
                            className="font-semibold text-brand-deep hover:underline text-xs sm:text-sm"
                          >
                            {product.sellerName}
                          </Link>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          to={`/birja/details/${product.id}`}
                          title={tr('Ətraflı məlumat')}
                          className="font-semibold text-slate-900 hover:text-brand hover:underline"
                        >
                          {product.productName}
                        </Link>
                        <div className="text-[11px] text-slate-400">{product.categoryName}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 whitespace-nowrap">{product.typeName}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">{product.economicRegionName}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-bold text-emerald-700 font-mono">{formatMoney(product.pricePerUnit)}</span>
                        <span className="text-[11px] text-slate-400"> / {unit}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-accent">
                        {formatQuantity(product.quantity)} {unit}
                      </td>
                      <td className="py-3.5 px-4">
                        <ProgressBar percent={percent} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap font-mono">{formatDate(product.createdAt)}</td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/birja/details/${product.id}`}
                          aria-label={tr('Ətraflı məlumat')}
                          title={tr('Ətraflı məlumat')}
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
          <div className="border-t border-slate-100">
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onChange={handlePageChange}
              disabled={listLoading}
              totalCount={totalCount}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
            />
          </div>
        </div>
      </PageContainer>

    </>
  );
};
