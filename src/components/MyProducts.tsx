import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Eye,
  Pencil,
  Trash2,
  FolderOpen,
  Save,
  Loader2,
  ImageOff,
} from 'lucide-react';
import { useLanguage, tr } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';
import { useLookup, LookupKey } from '../contexts/LookupContext';
import { LookupSelect } from './LookupSelect';
import { useProductCategoryOptions, optionsPlaceholder, OptionsState } from '../hooks/useProductCategoryOptions';
import { useFile } from '../contexts/FileContext';
import {
  useProduct,
  MyProductListItem,
  ProductEditData,
  ProductPayload,
  ProductDescription,
} from '../contexts/ProductContext';
import { ProductSpecsTable, ProductVolumeBox } from './ProductSpecs';
import {
  Pagination,
  Modal,
  Alert,
  ProgressBar,
  inputClass,
  textareaClass,
  labelClass,
  btnPrimary,
  btnAccent,
  btnOutline,
  cardClass,
} from './ui';
import type { LookupItem as LookupOption } from '../contexts/LookupContext';
import {
  clampPercent,
  formatDate,
  formatQuantity,
  onImageError,
  productImage,
  shortUnit,
  toDateInput,
} from '../utils/productHelpers';
import { isNotFound } from '../hooks/useApi';

const PAGE_SIZE = 10;
const LANGS = ['az', 'en', 'ru'] as const;
type LangCode = (typeof LANGS)[number];

type View = { name: 'list' } | { name: 'form'; id: number | null } | { name: 'details'; id: number };

interface FormState {
  productCategoryId: string;
  productSubCategoryId: string;
  productTypeId: string;
  qualityId: string;
  packagingId: string;
  caliberId: string;
  unitOfMeasureId: string;
  economicRegionId: string;
  quantity: string;
  pricePerUnit: string;
  harvestDate: string;
  storageDate: string;
  imageUrl: string | null;
  descriptions: Record<LangCode, string>;
}

const EMPTY_FORM: FormState = {
  productCategoryId: '',
  productSubCategoryId: '',
  productTypeId: '',
  qualityId: '',
  packagingId: '',
  caliberId: '',
  unitOfMeasureId: '',
  economicRegionId: '',
  quantity: '',
  pricePerUnit: '',
  harvestDate: '',
  storageDate: '',
  imageUrl: null,
  descriptions: { az: '', en: '', ru: '' },
};

const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

const idValue = (value: unknown) =>
  value === undefined || value === null || value === '' ? '' : String(value);

/** API-dən gələn redaktə məlumatını forma vəziyyətinə çevirir */
const toFormState = (data: ProductEditData): FormState => {
  const record = data as Record<string, unknown>;
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      const value = record[key];
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return undefined;
  };

  const descriptions: Record<LangCode, string> = { az: '', en: '', ru: '' };
  const list = record.descriptions;
  if (Array.isArray(list)) {
    (list as ProductDescription[]).forEach((item) => {
      const code = String(item?.languageCode || '').toLowerCase() as LangCode;
      if (LANGS.includes(code)) descriptions[code] = item.description || '';
    });
  } else if (typeof record.description === 'string') {
    descriptions.az = record.description;
  }

  return {
    productCategoryId: idValue(pick('productCategoryId', 'categoryId')),
    productSubCategoryId: idValue(pick('productSubCategoryId', 'subCategoryId')),
    productTypeId: idValue(pick('productTypeId', 'typeId')),
    qualityId: idValue(pick('qualityId')),
    packagingId: idValue(pick('packagingId')),
    caliberId: idValue(pick('caliberId')),
    unitOfMeasureId: idValue(pick('unitOfMeasureId', 'unitId')),
    economicRegionId: idValue(pick('economicRegionId')),
    quantity: idValue(pick('quantity')),
    pricePerUnit: idValue(pick('pricePerUnit')),
    harvestDate: toDateInput(pick('harvestDate') as string | undefined),
    storageDate: toDateInput(pick('storageDate') as string | undefined),
    imageUrl: (pick('imageUrl') as string | undefined) ?? null,
    descriptions,
  };
};

/** Siyahıda olmayan cari dəyəri (redaktə zamanı) seçimlərə əlavə edir */
const withCurrent = (list: LookupOption[], id: string, name?: string | null): LookupOption[] => {
  if (!id || list.some((item) => String(item.id) === id)) return list;
  return [...list, { id: Number(id), name: name || `#${id}` }];
};

const optionalId = (value: string) => (value ? Number(value) : null);

export const MyProducts: React.FC = () => {
  const { t } = useLanguage();
  const { formatMoney } = useCurrency();
  const { units } = useLookup();
  const { uploadImage, deleteImage, loading: fileLoading } = useFile();
  const { getMyProducts, getProductById, createProduct, updateProduct, deleteProduct } = useProduct();

  const [view, setView] = useState<View>({ name: 'list' });
  const [message, setMessage] = useState('');

  // ---------- Siyahı ----------
  const [products, setProducts] = useState<MyProductListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const listRequest = useRef(0);

  const fetchList = useCallback(() => {
    const current = ++listRequest.current;
    setListLoading(true);
    setListError('');
    getMyProducts(page, PAGE_SIZE)
      .then((result) => {
        if (current !== listRequest.current) return;
        const items = result.items || [];
        // Son səhifədəki yeganə məhsul silinəndə əvvəlki səhifəyə keç
        if (items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setProducts(items);
        setTotalPages(result.totalPages || 1);
        setTotalCount(result.totalCount || 0);
      })
      .catch((error: unknown) => {
        if (current !== listRequest.current) return;
        setProducts([]);
        if (!isNotFound(error)) setListError(errorText(error, tr('Məhsullarınızı yükləmək mümkün olmadı.')));
      })
      .finally(() => {
        if (current === listRequest.current) setListLoading(false);
      });
  }, [getMyProducts, page]);

  useEffect(() => {
    if (view.name === 'list') fetchList();
  }, [fetchList, view.name]);

  // ---------- Silmə ----------
  const [deleteTarget, setDeleteTarget] = useState<MyProductListItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteProduct(deleteTarget.id);
      setMessage(tr('"{name}" məhsulu silindi.', { name: deleteTarget.productName }));
      setDeleteTarget(null);
      fetchList();
    } catch (error) {
      setDeleteError(errorText(error, tr('Məhsulu silmək mümkün olmadı.')));
    } finally {
      setDeleting(false);
    }
  };

  // ---------- Ətraflı ----------
  const [details, setDetails] = useState<ProductEditData | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // ---------- Form ----------
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editSource, setEditSource] = useState<ProductEditData | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [formLang, setFormLang] = useState<LangCode>('az');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Kateqoriya → məhsul → növ seçimləri API-dən (yalnız form açıq olanda sorğu atılır)
  const categoryOptions = useProductCategoryOptions(
    form.productCategoryId,
    form.productSubCategoryId,
    false,
    view.name === 'form' && !formLoading
  );

  const openList = (successMessage = '') => {
    setMessage(successMessage);
    setView({ name: 'list' });
  };

  const openDetails = (id: number) => {
    setMessage('');
    setView({ name: 'details', id });
    setDetails(null);
    setDetailsError('');
    setDetailsLoading(true);
    getProductById(id)
      .then(setDetails)
      .catch((error: unknown) => setDetailsError(errorText(error, tr('Məhsul məlumatlarını yükləmək mümkün olmadı.'))))
      .finally(() => setDetailsLoading(false));
  };

  const openForm = (id: number | null) => {
    setMessage('');
    setView({ name: 'form', id });
    setFormError('');
    setFormLang('az');
    setEditSource(null);
    setOriginalImage(null);
    if (id === null) {
      setForm(EMPTY_FORM);
      return;
    }
    // Redaktədən əvvəl inputları doldurmaq üçün GET Product/{id}/edit
    setForm(EMPTY_FORM);
    setFormLoading(true);
    getProductById(id)
      .then((data) => {
        const state = toFormState(data);
        setEditSource(data);
        setForm(state);
        setOriginalImage(state.imageUrl);
      })
      .catch((error: unknown) => setFormError(errorText(error, tr('Məhsul məlumatlarını yükləmək mümkün olmadı.'))))
      .finally(() => setFormLoading(false));
  };

  const setField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'productCategoryId') {
        next.productSubCategoryId = '';
        next.productTypeId = '';
      }
      if (field === 'productSubCategoryId') next.productTypeId = '';
      return next;
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFormError('');
    const previous = form.imageUrl;
    try {
      const url = await uploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      // Bu formda əvvəl yüklənmiş, hələ yadda saxlanmamış şəkli sil
      if (previous && previous !== originalImage) deleteImage(previous).catch(() => undefined);
    } catch (error) {
      setFormError(errorText(error, tr('Şəkli yükləmək mümkün olmadı.')));
    }
  };

  const handleImageRemove = () => {
    const previous = form.imageUrl;
    setForm((prev) => ({ ...prev, imageUrl: null }));
    if (previous && previous !== originalImage) deleteImage(previous).catch(() => undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (view.name !== 'form') return;
    setFormError('');

    const quantity = Number(form.quantity);
    const pricePerUnit = Number(form.pricePerUnit);
    if (!form.productCategoryId || !form.productSubCategoryId || !form.productTypeId) {
      setFormError(tr('Kateqoriya, məhsul və növ seçilməlidir.'));
      return;
    }
    if (!form.unitOfMeasureId || !form.economicRegionId) {
      setFormError(tr('Ölçü vahidi və rayon seçilməlidir.'));
      return;
    }
    if (!(quantity > 0) || !(pricePerUnit > 0)) {
      setFormError(tr('Miqdar və qiymət sıfırdan böyük olmalıdır.'));
      return;
    }
    if (form.harvestDate && form.storageDate && form.storageDate < form.harvestDate) {
      setFormError(tr('Saxlanma tarixi yığım tarixindən əvvəl ola bilməz.'));
      return;
    }

    const payload: ProductPayload = {
      productCategoryId: Number(form.productCategoryId),
      productSubCategoryId: Number(form.productSubCategoryId),
      productTypeId: Number(form.productTypeId),
      qualityId: optionalId(form.qualityId),
      packagingId: optionalId(form.packagingId),
      caliberId: optionalId(form.caliberId),
      unitOfMeasureId: Number(form.unitOfMeasureId),
      economicRegionId: Number(form.economicRegionId),
      quantity,
      pricePerUnit,
      harvestDate: form.harvestDate || null,
      storageDate: form.storageDate || null,
      imageUrl: form.imageUrl,
      descriptions: LANGS.map((code) => ({ languageCode: code, description: form.descriptions[code].trim() })).filter(
        (item) => item.description
      ),
    };

    setSaving(true);
    try {
      if (view.id === null) {
        await createProduct(payload);
        openList(tr('Məhsul uğurla əlavə edildi.'));
        setPage(1);
      } else {
        await updateProduct(view.id, payload);
        // Şəkil dəyişdirilibsə köhnəsini serverdən sil
        if (originalImage && originalImage !== form.imageUrl) deleteImage(originalImage).catch(() => undefined);
        openList(tr('Məhsul məlumatları yeniləndi.'));
      }
    } catch (error) {
      setFormError(errorText(error, tr('Məhsulu yadda saxlamaq mümkün olmadı.')));
    } finally {
      setSaving(false);
    }
  };

  // Ortaq stillər
  const sectionHead = 'flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100';
  const sectionTitle = 'text-lg font-extrabold text-brand-deep uppercase tracking-tight m-0';
  const th = 'py-3.5 px-4 font-semibold';
  const td = 'py-3.5 px-4';
  const theadRow = 'bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap';
  const tableWrap = 'rounded-xl border border-slate-200 overflow-hidden';
  const iconBtn = 'inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors';
  const required = <sup className="text-red-500">*</sup>;

  // ================= Siyahı =================
  if (view.name === 'list') {
    return (
      <div className={`${cardClass} p-6 sm:p-8`}>
        <div className={sectionHead}>
          <h3 className={sectionTitle}>
            {t('products')} {totalCount > 0 && <span className="text-slate-400 font-bold">({totalCount})</span>}
          </h3>
          <button type="button" onClick={() => openForm(null)} className={btnAccent} title={tr('Məhsul əlavə et')}>
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t('addProduct')}</span>
          </button>
        </div>

        {message && <Alert tone="success" className="mb-4">{message}</Alert>}
        {listError && <Alert tone="error" className="mb-4">{listError}</Alert>}

        <div className={tableWrap}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className={theadRow}>
                  <th className={th}>№</th>
                  <th className={th}>{t('product')}</th>
                  <th className={th}>{t('type')}</th>
                  <th className={th}>{t('price')}</th>
                  <th className={th}>{t('quantity')}</th>
                  <th className={th}>{t('sale')}</th>
                  <th className={th}>{t('date')}</th>
                  <th className={`${th} text-right`}>{tr('Əməliyyat')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {listLoading && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      <Loader2 className="w-5 h-5 animate-spin inline-block mr-2 text-brand" />
                      {tr('Yüklənir...')}
                    </td>
                  </tr>
                )}
                {!listLoading && products.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-500">
                      {tr('Hələ məhsulunuz yoxdur. "')}{t('addProduct')}{tr('" düyməsi ilə ilk məhsulunuzu əlavə edin.')}
                    </td>
                  </tr>
                )}
                {!listLoading &&
                  products.map((product, i) => {
                    const percent = clampPercent(product.soldPercent);
                    const unit = shortUnit(product.unitName);
                    return (
                      <tr key={product.id} className="hover:bg-emerald-50/40 transition-colors">
                        <td className={`${td} text-slate-400 font-mono`}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                        <td className={td}>
                          <div className="flex items-center gap-2.5">
                            <img
                              src={productImage(product.imageUrl)}
                              onError={onImageError()}
                              alt=""
                              className="w-9 h-9 rounded-lg object-cover bg-slate-50 border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-semibold text-slate-900">{product.productName}</div>
                              <div className="text-[11px] text-slate-400">{product.categoryName}</div>
                            </div>
                          </div>
                        </td>
                        <td className={`${td} text-slate-600`}>{product.typeName}</td>
                        <td className={`${td} whitespace-nowrap`}>
                          <span className="font-bold text-emerald-700 font-mono">{formatMoney(product.pricePerUnit)}</span>
                          <span className="text-[11px] text-slate-400"> / {unit}</span>
                        </td>
                        <td className={`${td} whitespace-nowrap font-mono font-bold text-accent`}>
                          {formatQuantity(product.quantity)} {unit}
                        </td>
                        <td className={td}><ProgressBar percent={percent} label={`${percent} %`} /></td>
                        <td className={`${td} text-xs text-slate-500 whitespace-nowrap font-mono`}>{formatDate(product.createdAt)}</td>
                        <td className={`${td} text-right whitespace-nowrap`}>
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetails(product.id)}
                              className={`${iconBtn} bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white`}
                              title={tr('Ətraflı məlumat')}
                              aria-label={tr('Ətraflı məlumat')}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openForm(product.id)}
                              className={`${iconBtn} bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white`}
                              title={tr('Redaktə et')}
                              aria-label={tr('Redaktə et')}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError('');
                                setDeleteTarget(product);
                              }}
                              className={`${iconBtn} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
                              title={tr('Sil')}
                              aria-label={tr('Sil')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} disabled={listLoading} />
          </div>
        </div>

        {/* Silmə təsdiqi */}
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => !deleting && setDeleteTarget(null)}
          title={tr('Məhsulu sil')}
          maxWidth="max-w-md"
          footer={
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className={`${btnOutline} h-9 px-4`}>
                {tr('Ləğv et')}
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                {deleting ? tr('Silinir...') : tr('Bəli, sil')}
              </button>
            </div>
          }
        >
          {deleteError && <Alert tone="error" className="mb-3">{deleteError}</Alert>}
          <p className="text-sm text-slate-600 m-0">
            <strong className="text-slate-900">
              {deleteTarget?.productName} ({deleteTarget?.typeName})
            </strong>{' '}
            {tr('məhsulunu silmək istədiyinizə əminsiniz? Bu əməliyyat geri qaytarılmır.')}
          </p>
        </Modal>
      </div>
    );
  }

  // ================= Ətraflı =================
  if (view.name === 'details') {
    const description =
      (Array.isArray((details as Record<string, unknown> | null)?.descriptions)
        ? toFormState(details as ProductEditData).descriptions
        : null);
    return (
      <div className={`${cardClass} p-6 sm:p-8`}>
        <div className={sectionHead}>
          <button type="button" onClick={() => openList()} className={btnOutline}>
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </button>
          {details && (
            <button type="button" onClick={() => openForm(view.id)} className={btnPrimary}>
              <Pencil className="w-4 h-4" />
              {tr('Redaktə et')}
            </button>
          )}
        </div>
        {detailsLoading && (
          <div className="py-16 text-center text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-brand" />
            {tr('Məlumatlar yüklənir...')}
          </div>
        )}
        {detailsError && <Alert tone="error">{detailsError}</Alert>}
        {details && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                <img
                  src={productImage(details.imageUrl)}
                  onError={onImageError()}
                  alt={details.productName || ''}
                  className="w-full h-full object-contain"
                />
              </div>
              {details.quantity !== undefined && <ProductVolumeBox product={details} />}
            </div>
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-2xl font-extrabold text-brand-deep m-0">
                {details.productName}
                {details.typeName && ` (${details.typeName})`}
              </h2>
              {description ? (
                <div className="space-y-2">
                  {LANGS.filter((code) => description[code]).map((code) => (
                    <p key={code} className="text-slate-600 leading-relaxed m-0">
                      <span className="inline-block w-8 text-[11px] font-bold text-slate-400 uppercase">{code}</span>
                      {description[code]}
                    </p>
                  ))}
                </div>
              ) : (
                details.description && <p className="text-slate-600 leading-relaxed m-0">{details.description}</p>
              )}
              <ProductSpecsTable product={details} showSeller={false} />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= Əlavə et / Redaktə et =================
  const isEdit = view.id !== null;
  // Kateqoriya / məhsul / növ — ProductContext API; qalanları Lookup API-dən (LookupSelect)
  const selects: {
    field: keyof FormState;
    label: string;
    options?: LookupOption[];
    /** API-dən gələn siyahının vəziyyəti (kateqoriya / məhsul / növ) */
    state?: OptionsState;
    /** Doluysa select bağlıdır və bu mətn göstərilir */
    disabledText?: string | false;
    lookup?: LookupKey;
    currentName?: string | null;
    isRequired?: boolean;
    placeholder: string;
  }[] = [
    { field: 'productCategoryId', label: t('category'), isRequired: true, placeholder: tr('Kateqoriya seçin'),
      state: categoryOptions.categories,
      options: withCurrent(categoryOptions.categories.items, form.productCategoryId, editSource?.categoryName) },
    { field: 'productSubCategoryId', label: t('product'), isRequired: true, placeholder: tr('Məhsul seçin'),
      state: categoryOptions.subCategories,
      disabledText: !form.productCategoryId && tr('Əvvəlcə kateqoriya seçin'),
      options: withCurrent(categoryOptions.subCategories.items, form.productSubCategoryId, editSource?.productName) },
    { field: 'productTypeId', label: t('type'), isRequired: true, placeholder: tr('Növ seçin'),
      state: categoryOptions.types,
      disabledText: !form.productCategoryId && tr('Əvvəlcə kateqoriya seçin'),
      options: withCurrent(categoryOptions.types.items, form.productTypeId, editSource?.typeName) },
    { field: 'qualityId', label: t('quality'), placeholder: tr('Seçin'),
      lookup: 'qualities', currentName: editSource?.qualityName },
    { field: 'packagingId', label: t('packege'), placeholder: tr('Seçin'),
      lookup: 'packagings', currentName: editSource?.packagingName },
    { field: 'caliberId', label: t('productKalibry'), placeholder: tr('Seçin'),
      lookup: 'calibers', currentName: editSource?.caliberName },
    { field: 'unitOfMeasureId', label: t('unit'), isRequired: true, placeholder: tr('Vahid seçin'),
      lookup: 'units', currentName: editSource?.unitName },
    { field: 'economicRegionId', label: tr('Rayon'), isRequired: true, placeholder: tr('Rayon seçin'),
      lookup: 'regions', currentName: editSource?.economicRegionName },
  ];

  const unitLabel = shortUnit(units.find((u) => String(u.id) === form.unitOfMeasureId)?.name || editSource?.unitName);

  return (
    <div className={`${cardClass} p-6 sm:p-8`}>
      <div className={sectionHead}>
        <h3 className={sectionTitle}>{isEdit ? tr('Məhsulu redaktə et') : t('newProduct')}</h3>
        <button type="button" onClick={() => openList()} className={btnOutline} title={tr('Geri')} disabled={saving}>
          <ArrowLeft className="w-4 h-4" />
          {t('back')}
        </button>
      </div>

      {formError && <Alert tone="error" className="mb-4">{formError}</Alert>}

      {formLoading ? (
        <div className="py-16 text-center text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-brand" />
          {tr('Məlumatlar yüklənir...')}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {selects.map((select) => (
              <div key={select.field}>
                <label className={labelClass}>
                  {select.label} {select.isRequired && required}
                </label>
                {select.lookup ? (
                  <LookupSelect
                    lookup={select.lookup}
                    searchable={select.lookup === 'regions'}
                    searchPlaceholder={tr('Rayon axtar...')}
                    className={inputClass}
                    value={form[select.field] as string}
                    onChange={(value) => setField(select.field, value as never)}
                    placeholder={select.placeholder}
                    required={select.isRequired}
                    current={
                      form[select.field] && select.currentName
                        ? { id: Number(form[select.field]), name: select.currentName }
                        : null
                    }
                  />
                ) : (
                  <select
                    className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
                    value={form[select.field] as string}
                    onChange={(e) => setField(select.field, e.target.value as never)}
                    required={select.isRequired}
                    disabled={Boolean(select.disabledText)}
                    title={select.disabledText || select.state?.error || undefined}
                  >
                    <option value="">
                      {select.state
                        ? optionsPlaceholder(select.state, select.placeholder, select.disabledText)
                        : select.placeholder}
                    </option>
                    {(select.options || []).map((option) => (
                      <option key={option.id} value={option.id}>{option.name}</option>
                    ))}
                  </select>
                )}
              </div>
            ))}

            <div>
              <label className={labelClass}>{t('common')} {required}</label>
              <input
                type="number"
                min="0.01"
                step="any"
                className={inputClass}
                value={form.quantity}
                placeholder={unitLabel ? tr('Məs. 1000 {unit}', { unit: unitLabel }) : tr('Məs. 1000')}
                onChange={(e) => setField('quantity', e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>{t('productPriceUnit')} {unitLabel && `(AZN / ${unitLabel})`} {required}</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className={inputClass}
                value={form.pricePerUnit}
                placeholder={tr('Məs. 1.50')}
                onChange={(e) => setField('pricePerUnit', e.target.value)}
                required
              />
            </div>
            <div>
              <label className={labelClass}>{t('accumulated_at')}</label>
              <input type="date" className={inputClass} value={form.harvestDate} onChange={(e) => setField('harvestDate', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>{t('expiry_time')}</label>
              <input
                type="date"
                className={inputClass}
                value={form.storageDate}
                min={form.harvestDate || undefined}
                onChange={(e) => setField('storageDate', e.target.value)}
              />
            </div>
          </div>

          {/* Şəkil */}
          <div>
            <label className={labelClass}>{t('productImage')}</label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="w-28 h-28 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                {form.imageUrl ? (
                  <img src={productImage(form.imageUrl)} onError={onImageError()} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageOff className="w-7 h-7 text-slate-300" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className={`${btnOutline} cursor-pointer ${fileLoading ? 'opacity-60 pointer-events-none' : ''}`}>
                  {fileLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderOpen className="w-4 h-4" />}
                  <span>{fileLoading ? tr('Yüklənir...') : t('select.image')}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => void handleImageChange(e)} disabled={fileLoading} />
                </label>
                {form.imageUrl && (
                  <button type="button" onClick={handleImageRemove} className={`${btnOutline} text-red-600`}>
                    <Trash2 className="w-4 h-4" />
                    {tr('Şəkli sil')}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Təsvir (3 dil) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className={`${labelClass} mb-0`}>{t('aboutProduct')}</label>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100" role="tablist" aria-label={tr('Təsvirin dili')}>
                {LANGS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="tab"
                    aria-selected={formLang === code}
                    onClick={() => setFormLang(code)}
                    className={`relative w-10 h-8 rounded-md text-xs font-bold uppercase transition-colors ${
                      formLang === code ? 'bg-brand text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {code}
                    {form.descriptions[code].trim() && formLang !== code && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              key={formLang}
              className={textareaClass}
              rows={5}
              placeholder={
                formLang === 'az'
                  ? tr('Məhsul haqqında ətraflı məlumat (AZ)...')
                  : formLang === 'en'
                    ? 'Product description in English (EN)...'
                    : 'Описание продукта на русском (RU)...'
              }
              value={form.descriptions[formLang]}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, descriptions: { ...prev.descriptions, [formLang]: e.target.value } }))
              }
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => openList()} className={btnOutline} disabled={saving}>
              {tr('Ləğv et')}
            </button>
            <button type="submit" className={btnPrimary} disabled={saving || fileLoading}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? tr('Yadda saxlanılır...') : t('button.save')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
