import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLanguage, tr } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';
import { useProduct, ProductDetails, PublicProductListItem } from '../contexts/ProductContext';
import { ProductSpecsTable, ProductVolumeBox } from '../components/ProductSpecs';
import { InitialsAvatar } from '../components/InitialsAvatar';
import {
  clampPercent,
  formatDate,
  formatQuantity,
  onImageError,
  productImage,
  shortUnit,
} from '../utils/productHelpers';
import { Info, List, Eye, ArrowLeft, Phone, Mail, MapPin, Loader2 } from 'lucide-react';
import {
  PageHeader,
  PageContainer,
  ProfileHeader,
  TabBar,
  ProgressBar,
  Pagination,
  Alert,
  btnOutline,
  cardClass,
} from '../components/ui';
import { isNotFound } from '../hooks/useApi';

interface CompanyMainProps {
  initialTab?: 'profile' | 'products';
}

const PAGE_SIZE = 10;

interface SellerInfo {
  name: string;
  avatarUrl: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export const CompanyMain: React.FC<CompanyMainProps> = ({ initialTab = 'profile' }) => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { formatMoney } = useCurrency();
  const { getPublicProducts, getProductDetails } = useProduct();
  const [activeTab, setActiveTab] = useState<'profile' | 'products'>(initialTab);

  // Satıcının məhsulları (GET Product?sellerId=)
  const [products, setProducts] = useState<PublicProductListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const requestId = useRef(0);

  // Satıcı haqqında məlumat (ayrıca satıcı API-si olmadığı üçün məhsul cavablarından götürülür)
  const [seller, setSeller] = useState<SellerInfo | null>(null);

  // Seçilmiş məhsulun detalları (GET Product/{id})
  const [selectedProduct, setSelectedProduct] = useState<ProductDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Satıcı dəyişəndə hər şey sıfırlanır
  useEffect(() => {
    setSeller(null);
    setSelectedProduct(null);
    setPage(1);
  }, [id]);

  const fetchProducts = useCallback(() => {
    if (!id) return;
    const current = ++requestId.current;
    setListLoading(true);
    setListError('');
    getPublicProducts({ sellerId: id, page, pageSize: PAGE_SIZE })
      .then((result) => {
        if (current !== requestId.current) return;
        const items = result.items || [];
        setProducts(items);
        setTotalPages(result.totalPages || 1);
        setTotalCount(result.totalCount || 0);

        const first = items[0];
        if (first) {
          setSeller((prev) => prev ?? {
            name: first.sellerName,
            avatarUrl: first.sellerAvatarUrl,
            phone: null,
            email: null,
            address: null,
          });
          // Əlaqə məlumatları yalnız detallarda gəlir
          getProductDetails(first.id)
            .then((details) => {
              if (current !== requestId.current) return;
              setSeller({
                name: details.sellerName || first.sellerName,
                avatarUrl: details.sellerAvatarUrl ?? first.sellerAvatarUrl,
                phone: details.sellerPhone,
                email: details.sellerEmail,
                address: details.sellerAddress,
              });
            })
            .catch(() => undefined);
        }
      })
      .catch((error: unknown) => {
        if (current !== requestId.current) return;
        setProducts([]);
        if (!isNotFound(error)) setListError(error instanceof Error ? error.message : tr('Məhsullar yüklənmədi.'));
      })
      .finally(() => {
        if (current === requestId.current) setListLoading(false);
      });
  }, [id, page, getPublicProducts, getProductDetails, language]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const openProduct = (productId: number) => {
    setSelectedProduct(null);
    setDetailsError('');
    setDetailsLoading(true);
    getProductDetails(productId)
      .then(setSelectedProduct)
      .catch((error: unknown) =>
        setDetailsError(error instanceof Error ? error.message : tr('Məhsul məlumatları yüklənmədi.'))
      )
      .finally(() => setDetailsLoading(false));
  };

  const closeProduct = () => {
    setSelectedProduct(null);
    setDetailsError('');
    setDetailsLoading(false);
  };

  const switchTab = (tab: 'profile' | 'products') => {
    setActiveTab(tab);
    closeProduct();
  };

  const sellerName = seller?.name || (listLoading ? tr('Yüklənir...') : tr('Satıcı'));
  const showingDetails = detailsLoading || Boolean(selectedProduct) || Boolean(detailsError);

  const contactRows = [
    { icon: Phone, label: t('dashboardComponent.phone'), value: seller?.phone, href: seller?.phone ? `tel:${seller.phone}` : undefined },
    { icon: Mail, label: t('dashboardComponent.email'), value: seller?.email, href: seller?.email ? `mailto:${seller.email}` : undefined },
    { icon: MapPin, label: t('dashboardComponent.address'), value: seller?.address },
  ];

  return (
    <>
      <PageHeader breadcrumb={[{ label: sellerName }]} title={t('dashboard')} />

      <PageContainer className="py-6 space-y-5">
        <ProfileHeader
          name={sellerName}
          avatar={
            <InitialsAvatar
              src={seller?.avatarUrl}
              name={seller?.name}
              className="w-full h-full rounded-full"
              textClassName="text-3xl"
            />
          }
        />

        <TabBar
          tabs={[
            { id: 'profile', label: t('dashboardComponent.profileInfo'), icon: Info },
            { id: 'products', label: `${t('dashboardComponent.product')} (${totalCount})`, icon: List },
          ]}
          active={activeTab}
          onChange={switchTab}
        />

        {listError && <Alert tone="error">{listError}</Alert>}

        {/* Tab 1: Profil */}
        {activeTab === 'profile' && (
          <div className={`${cardClass} p-6 sm:p-8`}>
            <h4 className="text-base font-bold text-slate-900 mb-4">{t('dashboardComponent.contactInfo')}</h4>
            {!listLoading && !seller ? (
              <p className="text-sm text-slate-500 m-0">{tr('Bu satıcının hələ birjada aktiv məhsulu yoxdur.')}</p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                {contactRows.map((row) => (
                  <li key={row.label} className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-lg bg-emerald-50 text-brand flex items-center justify-center shrink-0">
                      <row.icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <small className="block text-xs text-slate-400">{row.label}</small>
                      {row.value ? (
                        row.href ? (
                          <a className="font-semibold text-slate-900 hover:text-brand break-all" href={row.href}>{row.value}</a>
                        ) : (
                          <span className="font-semibold text-slate-900">{row.value}</span>
                        )
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: Məhsullar */}
        {activeTab === 'products' && !showingDetails && (
          <div className={`${cardClass} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap">
                    <th className="py-3.5 px-4 font-semibold">№</th>
                    <th className="py-3.5 px-4 font-semibold">{t('product')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('type')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('price')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('quantity')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('sale')}</th>
                    <th className="py-3.5 px-4 font-semibold">{t('date')}</th>
                    <th className="py-3.5 px-4 font-semibold text-right">{t('see')}</th>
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
                      <td colSpan={8} className="py-10 text-center text-slate-500">{tr('Məhsul tapılmadı.')}</td>
                    </tr>
                  )}
                  {!listLoading && products.map((product, i) => {
                    const percent = clampPercent(product.soldPercent);
                    const unit = shortUnit(product.unitName);
                    return (
                      <tr key={product.id} className="hover:bg-emerald-50/40 transition-colors">
                        <td className="py-3.5 px-4 text-slate-400 font-mono">{(page - 1) * PAGE_SIZE + i + 1}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{product.productName}</td>
                        <td className="py-3.5 px-4 text-slate-600">{product.typeName}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-bold text-emerald-700 font-mono">{formatMoney(product.pricePerUnit)}</span>
                          <span className="text-[11px] text-slate-400"> / {unit}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-accent">
                          {formatQuantity(product.quantity)} {unit}
                        </td>
                        <td className="py-3.5 px-4"><ProgressBar percent={percent} label={`${percent} %`} /></td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap font-mono">
                          {formatDate(product.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openProduct(product.id)}
                            aria-label={tr('Ətraflı məlumat')}
                            title={tr('Ətraflı məlumat')}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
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
        )}

        {/* Tab 2: Şirkət daxilində məhsul detalı */}
        {activeTab === 'products' && showingDetails && (
          <div className={`${cardClass} p-6 sm:p-8`}>
            <button type="button" onClick={closeProduct} className={`${btnOutline} mb-6`}>
              <ArrowLeft className="w-4 h-4" />
              {t('back')}
            </button>
            {detailsLoading && (
              <div className="py-16 text-center text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-brand" />
                {tr('Məlumatlar yüklənir...')}
              </div>
            )}
            {detailsError && <Alert tone="error">{detailsError}</Alert>}
            {selectedProduct && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-4">
                  <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                    <img
                      src={productImage(selectedProduct.imageUrl)}
                      onError={onImageError()}
                      alt={selectedProduct.productName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <ProductVolumeBox product={selectedProduct} />
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="text-2xl font-extrabold text-brand-deep m-0">
                    {selectedProduct.productName} ({selectedProduct.typeName})
                  </h2>
                  {selectedProduct.description && <p className="text-slate-600 leading-relaxed m-0">{selectedProduct.description}</p>}
                  <ProductSpecsTable product={selectedProduct} showSeller={false} />
                </div>
              </div>
            )}
          </div>
        )}
      </PageContainer>
    </>
  );
};
