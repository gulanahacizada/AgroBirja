import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useLanguage, tr } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';
import { useProduct, ProductDetails } from '../contexts/ProductContext';
import { useOffer } from '../contexts/OfferContext';
import { useAuth } from '../contexts/AuthContext';
import { ProductSpecsTable, ProductVolumeBox } from '../components/ProductSpecs';
import { onImageError, productImage, shortUnit } from '../utils/productHelpers';
import { ArrowLeft, CheckCircle2, Send, Loader2, LogIn, Info } from 'lucide-react';
import { PageHeader, PageContainer, Alert, textareaClass, labelClass, btnAccent, btnOutline, cardClass } from '../components/ui';
import { isNotFound } from '../hooks/useApi';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { formatMoney } = useCurrency();
  const { getProductDetails } = useProduct();
  const { createOffer } = useOffer();
  const { user } = useAuth();
  const location = useLocation();

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Inputlar mətn kimi saxlanılır ki, tam silinə bilsin (boş sahə 0-a çevrilmir)
  const [amount, setAmount] = useState<string>('100');
  const [offerPrice, setOfferPrice] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [sending, setSending] = useState(false);
  const [offerError, setOfferError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    window.scrollTo(0, 0);
    setLoading(true);
    setError('');
    getProductDetails(id)
      .then((details) => {
        if (!active) return;
        setProduct(details);
        setOfferPrice(String(details.pricePerUnit ?? ''));
        setAmount('100');
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setProduct(null);
        setError(isNotFound(requestError) ? tr('Məhsul tapılmadı.') : requestError instanceof Error ? requestError.message : tr('Məhsul tapılmadı.'));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, getProductDetails, language]);

  const amountValue = Number(amount);
  const offerPriceValue = Number(offerPrice);
  const totalPrice = amount && offerPrice ? (amountValue * offerPriceValue).toFixed(2) : '';

  // Təklif göndər: POST Offer { productId, quantity, unitPrice, note }
  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setOfferError('');
    setSubmitted(false);
    if (!(amountValue > 0) || !(offerPriceValue > 0)) {
      setOfferError(tr('Miqdar və qiymət sıfırdan böyük olmalıdır.'));
      return;
    }
    setSending(true);
    try {
      await createOffer({
        productId: product.id,
        quantity: amountValue,
        unitPrice: offerPriceValue,
        note: note.trim(),
      });
      setSubmitted(true);
      setNote('');
    } catch (requestError) {
      setOfferError(requestError instanceof Error ? requestError.message : tr('Təklifi göndərmək mümkün olmadı.'));
    } finally {
      setSending(false);
    }
  };

  // Input + vahid (addon) birləşməsi
  const addonWrap = 'flex rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-brand/30 focus-within:border-brand';
  const addonInput = 'flex-1 min-w-0 h-10 px-3.5 text-sm text-slate-800 bg-transparent focus:outline-none';
  const addon = 'px-3 flex items-center text-xs font-semibold text-slate-500 bg-slate-50 border-l border-slate-200 whitespace-nowrap';

  const backButton = (
    <Link to="/birja" className={btnOutline}>
      <ArrowLeft className="w-4 h-4" />
      {tr('Birjaya qayıt')}
    </Link>
  );

  if (loading || !product) {
    return (
      <>
        <PageHeader
          breadcrumb={[{ label: t('navigation.birja'), to: '/birja' }, { label: loading ? tr('Yüklənir...') : tr('Məhsul') }]}
          title={loading ? tr('Yüklənir...') : tr('Məhsul tapılmadı')}
          actions={backButton}
        />
        <PageContainer className="py-6">
          {loading ? (
            <div className={`${cardClass} py-20 text-center text-slate-500`}>
              <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-brand" />
              {tr('Məlumatlar yüklənir...')}
            </div>
          ) : (
            <Alert tone="error">{error || tr('Məhsul tapılmadı.')}</Alert>
          )}
        </PageContainer>
      </>
    );
  }

  const unit = shortUnit(product.unitName);
  const remaining = Math.max(product.quantity - (product.soldQuantity ?? 0), 0);
  // Öz məhsuluna təklif göndərmək olmaz (istifadəçinin id-si və ya e-poçtu satıcı ilə üst-üstə düşürsə)
  const userId = user?.id ?? user?.userId;
  const userEmail = typeof user?.email === 'string' ? user.email.toLowerCase() : '';
  const isOwnProduct =
    (userId !== undefined && String(userId) === String(product.sellerId)) ||
    (Boolean(userEmail) && userEmail === (product.sellerEmail || '').toLowerCase());
  const title = `${product.productName} (${product.typeName})`;

  return (
    <>
      <PageHeader
        breadcrumb={[
          { label: t('navigation.birja'), to: '/birja' },
          { label: title },
        ]}
        title={title}
        actions={backButton}
      />

      <PageContainer className="py-6">
        <div className={`${cardClass} p-6 sm:p-8`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Şəkil və həcm */}
            <div className="lg:col-span-5 space-y-4">
              <div className="aspect-[4/3] rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                <img
                  src={productImage(product.imageUrl)}
                  onError={onImageError()}
                  alt={product.productName}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">{t('price')}</div>
                <div className="text-2xl font-extrabold text-emerald-700 font-mono">
                  {formatMoney(product.pricePerUnit)} <span className="text-sm font-normal text-slate-700">/ {unit}</span>
                </div>
              </div>
              <ProductVolumeBox product={product} />
            </div>

            {/* Detallar */}
            <div className="lg:col-span-7 space-y-5">
              {product.description && (
                <p className="text-base text-slate-600 leading-relaxed m-0">{product.description}</p>
              )}

              <ProductSpecsTable product={product} />

              {/* Təklif */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
                <div className="px-5 py-3 bg-white border-b border-slate-100">
                  <span className="text-sm font-bold text-brand-deep">{t('offerComponent.offer')}</span>
                </div>
                <div className="p-5">
                  {!user ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                      <span className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-brand shrink-0" />
                        {tr('Təklif göndərmək üçün hesabınıza daxil olun.')}
                      </span>
                      <Link to="/login" state={{ from: location.pathname }} className={btnAccent}>
                        <LogIn className="w-4 h-4" />
                        {tr('Daxil ol')}
                      </Link>
                    </div>
                  ) : isOwnProduct ? (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Info className="w-4 h-4 text-brand shrink-0" />
                      {tr('Bu sizin məhsulunuzdur — öz məhsulunuza təklif göndərə bilməzsiniz.')}
                    </div>
                  ) : (
                  <>
                  {submitted && (
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 mb-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        {tr('Təklifiniz satıcıya uğurla göndərildi!')}
                      </span>
                      <Link to="/dashboard/offers" className="underline underline-offset-2 text-white hover:text-emerald-100">
                        {tr('Təkliflərimə bax')}
                      </Link>
                    </div>
                  )}
                  {offerError && <Alert tone="error" className="mb-4">{offerError}</Alert>}

                  <form onSubmit={(e) => void handleSendOffer(e)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="offer-amount" className={labelClass}>{t('offerComponent.needCommon')}</label>
                        <div className={addonWrap}>
                          <input
                            type="number"
                            id="offer-amount"
                            min="0.01"
                            step="any"
                            max={remaining || undefined}
                            className={addonInput}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                          />
                          <span className={addon}>{unit}</span>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="offer-price" className={labelClass}>{t('offerComponent.offerPrice')}</label>
                        <div className={addonWrap}>
                          <input
                            type="number"
                            step="0.01"
                            id="offer-price"
                            min="0.01"
                            className={addonInput}
                            value={offerPrice}
                            onChange={(e) => setOfferPrice(e.target.value)}
                            required
                          />
                          <span className={addon}>{tr('AZN /')} {unit}</span>
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>{t('offerComponent.totalPrice')}</label>
                        <div className={`${addonWrap} bg-slate-50`}>
                          <input type="text" className={`${addonInput} font-bold text-emerald-700`} value={totalPrice} readOnly />
                          <span className={addon}>AZN</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="offer-note" className={labelClass}>{t('offerComponent.commit')}</label>
                      <textarea
                        id="offer-note"
                        className={textareaClass}
                        rows={4}
                        placeholder={t('offerComponent.writeCommit')}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      ></textarea>
                    </div>

                    <button type="submit" className={btnAccent} disabled={sending}>
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      {sending ? tr('Göndərilir...') : t('offerComponent.sendOffer')}
                    </button>
                  </form>
                  </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>
    </>
  );
};
