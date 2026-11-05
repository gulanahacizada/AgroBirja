import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, Check, X, PenLine, Loader2, Inbox, Send, ExternalLink } from 'lucide-react';
import { useLanguage, tr } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';
import {
  useOffer,
  Offer,
  OfferDirection,
  OfferStatusKey,
} from '../contexts/OfferContext';
import {
  Pagination,
  Modal,
  Alert,
  inputClass,
  textareaClass,
  labelClass,
  btnPrimary,
  btnAccent,
  btnOutline,
  cardClass,
} from './ui';
import { formatDate, formatQuantity, shortUnit } from '../utils/productHelpers';
import { isNotFound } from '../hooks/useApi';

const PAGE_SIZE = 10;

const DIRECTIONS: { value: OfferDirection; label: string; icon: React.ElementType }[] = [
  { value: 'incoming', label: 'Mənə gələn təkliflər', icon: Inbox },
  { value: 'outgoing', label: 'Göndərdiyim təkliflər', icon: Send },
];

// Status filtri — backend-ə göndərilən dəyərlər (enum adları)
const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: '', label: 'Bütün statuslar' },
  { value: 'Pending', label: 'Gözləmədə' },
  { value: 'Countered', label: 'Əks təklif verilib' },
  { value: 'Accepted', label: 'Qəbul edilib' },
  { value: 'Rejected', label: 'Rədd edilib' },
];

const STATUS_STYLE: Record<OfferStatusKey, { label: string; className: string }> = {
  pending: { label: 'Gözləmədə', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  countered: { label: 'Əks təklif', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  accepted: { label: 'Qəbul edilib', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rədd edilib', className: 'bg-red-50 text-red-700 border-red-200' },
  unknown: { label: '—', className: 'bg-slate-50 text-slate-600 border-slate-200' },
};

const StatusBadge: React.FC<{ offer: Pick<Offer, 'status' | 'statusText'> }> = ({ offer }) => {
  const style = STATUS_STYLE[offer.status];
  return (
    <span className={`inline-block px-2.5 py-1 rounded-md border text-xs font-bold whitespace-nowrap ${style.className}`}>
      {offer.status === 'unknown' ? offer.statusText || tr(style.label) : tr(style.label)}
    </span>
  );
};

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

type ConfirmAction = 'accept' | 'reject' | null;

export const MyOffers: React.FC = () => {
  const { t, language } = useLanguage();
  const { formatMoney } = useCurrency();
  const { getMyOffers, getOfferById, acceptOffer, rejectOffer, replyOffer } = useOffer();

  const [direction, setDirection] = useState<OfferDirection>('incoming');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');

  // ---------- Siyahı ----------
  const [offers, setOffers] = useState<Offer[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const listRequest = useRef(0);

  // ---------- Ətraflı ----------
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [details, setDetails] = useState<Offer | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // ---------- Əməliyyatlar ----------
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [replyOpen, setReplyOpen] = useState(false);
  const [reply, setReply] = useState({ quantity: '', unitPrice: '', note: '' });

  const fetchList = useCallback(() => {
    const current = ++listRequest.current;
    setListLoading(true);
    setListError('');
    getMyOffers({ direction, status, page, pageSize: PAGE_SIZE })
      .then((result) => {
        if (current !== listRequest.current) return;
        setOffers(result.items);
        setTotalPages(result.totalPages || 1);
        setTotalCount(result.totalCount || 0);
      })
      .catch((error: unknown) => {
        if (current !== listRequest.current) return;
        setOffers([]);
        setTotalPages(1);
        setTotalCount(0);
        if (!isNotFound(error)) setListError(errorText(error, tr('Təklifləri yükləmək mümkün olmadı.')));
      })
      .finally(() => {
        if (current === listRequest.current) setListLoading(false);
      });
    // language — dil dəyişəndə yenidən yüklə
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getMyOffers, direction, status, page, language]);

  useEffect(() => {
    if (selectedId === null) fetchList();
  }, [fetchList, selectedId]);

  const loadDetails = useCallback(
    (id: number) => {
      setDetailsLoading(true);
      setDetailsError('');
      return getOfferById(id)
        .then(setDetails)
        .catch((error: unknown) => setDetailsError(errorText(error, tr('Təklifin məlumatlarını yükləmək mümkün olmadı.'))))
        .finally(() => setDetailsLoading(false));
    },
    [getOfferById]
  );

  const openDetails = (id: number) => {
    setMessage('');
    setSelectedId(id);
    setDetails(null);
    void loadDetails(id);
  };

  const closeDetails = () => {
    setSelectedId(null);
    setDetails(null);
    setDetailsError('');
  };

  // Filtr dəyişəndə 1-ci səhifəyə qayıt
  const changeDirection = (value: OfferDirection) => {
    setDirection(value);
    setPage(1);
    setMessage('');
  };
  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  // Hazırkı istifadəçi bu təklifə cavab verə bilərmi?
  // Backend canRespond / canReply bildirirsə ona, yoxsa: mənə gələn və gözləmədə / əks təklif statusunda olan təklif.
  const canRespond = (offer: Offer) =>
    offer.canRespond !== null
      ? offer.canRespond
      : direction === 'incoming' && (offer.status === 'pending' || offer.status === 'countered');

  const runAction = async (action: () => Promise<unknown>, successText: string) => {
    if (selectedId === null) return;
    setActionLoading(true);
    setActionError('');
    try {
      await action();
      setMessage(successText);
      setConfirmAction(null);
      setReplyOpen(false);
      await loadDetails(selectedId);
    } catch (error) {
      setActionError(errorText(error, tr('Əməliyyatı yerinə yetirmək mümkün olmadı.')));
    } finally {
      setActionLoading(false);
    }
  };

  const openReply = () => {
    if (!details) return;
    const last = details.messages[details.messages.length - 1];
    setReply({
      quantity: String(last?.quantity || details.quantity || ''),
      unitPrice: String(last?.unitPrice || details.unitPrice || ''),
      note: '',
    });
    setActionError('');
    setReplyOpen(true);
  };

  const submitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details) return;
    const quantity = Number(reply.quantity);
    const unitPrice = Number(reply.unitPrice);
    if (!(quantity > 0) || !(unitPrice > 0)) {
      setActionError(tr('Miqdar və qiymət sıfırdan böyük olmalıdır.'));
      return;
    }
    void runAction(
      () => replyOffer(details.id, { quantity, unitPrice, note: reply.note.trim() }),
      tr('Cavabınız (əks təklif) göndərildi.')
    );
  };

  // Ortaq stillər
  const sectionHead = 'flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100';
  const sectionTitle = 'text-lg font-extrabold text-brand-deep uppercase tracking-tight m-0';
  const th = 'py-3.5 px-4 font-semibold';
  const td = 'py-3.5 px-4';
  const theadRow = 'bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap';
  const tableWrap = 'rounded-xl border border-slate-200 overflow-hidden';
  const iconBtn = 'inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors';
  const addonWrap = 'flex rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-brand/30 focus-within:border-brand';
  const addonInput = 'flex-1 min-w-0 h-10 px-3.5 text-sm text-slate-800 bg-transparent focus:outline-none';
  const addon = 'px-3 flex items-center text-xs font-semibold text-slate-500 bg-slate-50 border-l border-slate-200 whitespace-nowrap';

  const counterpartLabel = direction === 'incoming' ? tr('Alıcı') : tr('Satıcı');

  // ================= Ətraflı =================
  if (selectedId !== null) {
    const unit = shortUnit(details?.unitName);
    const replyTotal = Number(reply.quantity || 0) * Number(reply.unitPrice || 0);

    return (
      <div className={`${cardClass} p-6 sm:p-8 space-y-6`}>
        <div className={`${sectionHead} mb-0`}>
          <h3 className={sectionTitle}>{tr('Təklif №')}{selectedId}</h3>
          <button type="button" onClick={closeDetails} className={btnOutline}>
            <ArrowLeft className="w-4 h-4" />
            {t('back')}
          </button>
        </div>

        {message && <Alert tone="success">{message}</Alert>}
        {detailsError && <Alert tone="error">{detailsError}</Alert>}

        {detailsLoading && !details && (
          <div className="py-16 text-center text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-brand" />
            {tr('Məlumatlar yüklənir...')}
          </div>
        )}

        {details && (
          <>
            {/* Məhsul və tərəflər */}
            <div className={tableWrap}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className={theadRow}>
                      <th className={th}>{t('offerComponent.product')}</th>
                      <th className={th}>{t('offerComponent.kind')}</th>
                      {details.productPrice !== null && <th className={th}>{tr('Satış qiyməti')}</th>}
                      <th className={th}>{tr('Alıcı')}</th>
                      <th className={th}>{tr('Satıcı')}</th>
                      <th className={th}>{tr('Status')}</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-700 whitespace-nowrap">
                    <tr>
                      <td className={`${td} font-bold text-slate-900`}>
                        {details.productId ? (
                          <Link to={`/birja/details/${details.productId}`} className="hover:text-brand hover:underline inline-flex items-center gap-1">
                            {details.productName || tr('Məhsul №{id}', { id: details.productId })}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        ) : (
                          details.productName || '—'
                        )}
                        {details.categoryName && <div className="text-[11px] font-normal text-slate-400">{details.categoryName}</div>}
                      </td>
                      <td className={td}>{details.typeName || '—'}</td>
                      {details.productPrice !== null && (
                        <td className={`${td} font-mono`}>
                          {formatMoney(Number(details.productPrice))} / {unit}
                        </td>
                      )}
                      <td className={`${td} font-semibold`}>{details.buyerName || '—'}</td>
                      <td className={`${td} font-semibold`}>{details.sellerName || '—'}</td>
                      <td className={td}><StatusBadge offer={details} /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Təklif və cavablar */}
            <div>
              <h3 className={`${sectionTitle} mb-4`}>{t('offerComponent.offerAndResponse')}</h3>
              <div className={tableWrap}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className={theadRow}>
                        <th className={th}>№</th>
                        <th className={th}>{tr('Göndərən')}</th>
                        <th className={th}>{t('offerComponent.common')}</th>
                        <th className={th}>{t('offerComponent.price')}</th>
                        <th className={th}>{t('offerComponent.totalPrice')}</th>
                        <th className={th}>{t('offerComponent.note')}</th>
                        <th className={th}>{t('offerComponent.date')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {details.messages.map((item, i) => (
                        <tr key={item.id} className={item.isMine ? 'bg-emerald-50/40' : undefined}>
                          <td className={`${td} whitespace-nowrap text-slate-400 font-mono`}>{i + 1}</td>
                          <td className={`${td} whitespace-nowrap font-semibold`}>
                            {item.senderName || (i === 0 ? details.buyerName : '—')}
                            {item.isMine && <span className="ml-1.5 text-[10px] font-bold text-emerald-700">{tr('(siz)')}</span>}
                          </td>
                          <td className={`${td} whitespace-nowrap font-mono`}>{formatQuantity(item.quantity)} {unit}</td>
                          <td className={`${td} whitespace-nowrap font-mono`}>{formatMoney(item.unitPrice)} / {unit}</td>
                          <td className={`${td} whitespace-nowrap font-mono font-bold text-emerald-700`}>{formatMoney(item.totalPrice)}</td>
                          <td className={`${td} min-w-[180px]`}>{item.note || '—'}</td>
                          <td className={`${td} whitespace-nowrap text-xs text-slate-500 font-mono`}>{formatDate(item.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {canRespond(details) && (
                <div className="flex flex-wrap justify-end gap-2 mt-5">
                  <button type="button" onClick={() => { setActionError(''); setConfirmAction('accept'); }} className={btnPrimary}>
                    <Check className="w-4 h-4" />
                    {tr('Qəbul et')}
                  </button>
                  <button type="button" onClick={() => { setActionError(''); setConfirmAction('reject'); }} className={btnAccent}>
                    <X className="w-4 h-4" />
                    {tr('Rədd et')}
                  </button>
                  <button type="button" onClick={openReply} className={btnOutline}>
                    <PenLine className="w-4 h-4" />
                    {tr('Əks təklif göndər')}
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Qəbul / rədd təsdiqi */}
        <Modal
          open={confirmAction !== null}
          onClose={() => !actionLoading && setConfirmAction(null)}
          title={confirmAction === 'accept' ? tr('Təklifi qəbul et') : tr('Təklifi rədd et')}
          maxWidth="max-w-md"
          footer={
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmAction(null)} disabled={actionLoading} className={`${btnOutline} h-9 px-4`}>
                {tr('Ləğv et')}
              </button>
              <button
                type="button"
                disabled={actionLoading || !details}
                onClick={() =>
                  details &&
                  void runAction(
                    () => (confirmAction === 'accept' ? acceptOffer(details.id) : rejectOffer(details.id)),
                    confirmAction === 'accept' ? tr('Təklif qəbul edildi.') : tr('Təklif rədd edildi.')
                  )
                }
                className={`${confirmAction === 'accept' ? btnPrimary : btnAccent} h-9 px-4`}
              >
                {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {confirmAction === 'accept' ? tr('Bəli, qəbul et') : tr('Bəli, rədd et')}
              </button>
            </div>
          }
        >
          {actionError && <Alert tone="error" className="mb-3">{actionError}</Alert>}
          {details && (
            <p className="text-sm text-slate-600 m-0">
              <strong className="text-slate-900">{details.productName}</strong> {tr('üçün')}{' '}
              <strong className="text-slate-900">
                {formatQuantity(details.messages[details.messages.length - 1]?.quantity ?? details.quantity)} {unit}
              </strong>{' '}
              {tr('həcmində təklifi')} {confirmAction === 'accept' ? tr('qəbul') : tr('rədd')} {tr('etmək istədiyinizə əminsiniz?')}
            </p>
          )}
        </Modal>

        {/* Əks təklif (reply) */}
        <Modal open={replyOpen} onClose={() => !actionLoading && setReplyOpen(false)} title={tr('Əks təklif göndər')} maxWidth="max-w-2xl">
          <form onSubmit={submitReply} className="space-y-4">
            {actionError && <Alert tone="error">{actionError}</Alert>}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>{tr('Miqdar')}</label>
                <div className={addonWrap}>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    className={addonInput}
                    value={reply.quantity}
                    onChange={(e) => setReply({ ...reply, quantity: e.target.value })}
                    required
                  />
                  {unit && <span className={addon}>{unit}</span>}
                </div>
              </div>
              <div>
                <label className={labelClass}>{tr('Vahid qiyməti')}</label>
                <div className={addonWrap}>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    className={addonInput}
                    value={reply.unitPrice}
                    onChange={(e) => setReply({ ...reply, unitPrice: e.target.value })}
                    required
                  />
                  <span className={addon}>AZN{unit && ` / ${unit}`}</span>
                </div>
              </div>
              <div>
                <label className={labelClass}>{tr('Ümumi məbləğ')}</label>
                <div className={`${addonWrap} bg-slate-50`}>
                  <input type="text" className={`${addonInput} font-bold text-emerald-700`} value={replyTotal.toFixed(2)} readOnly />
                  <span className={addon}>AZN</span>
                </div>
              </div>
            </div>
            <div>
              <label className={labelClass}>{t('offerComponent.commit')}</label>
              <textarea
                className={textareaClass}
                rows={4}
                placeholder={tr('Məs. Əks təklif, çatdırılma şərtləri...')}
                value={reply.note}
                onChange={(e) => setReply({ ...reply, note: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReplyOpen(false)} disabled={actionLoading} className={btnOutline}>
                {tr('Ləğv et')}
              </button>
              <button type="submit" disabled={actionLoading} className={btnAccent}>
                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {tr('Göndər')}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // ================= Siyahı =================
  return (
    <div className={`${cardClass} p-6 sm:p-8`}>
      <div className={sectionHead}>
        <h3 className={sectionTitle}>
          {t('dashboardComponent.offers')} {totalCount > 0 && <span className="text-slate-400 font-bold">({totalCount})</span>}
        </h3>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <select
            className={`${inputClass} sm:w-60`}
            value={direction}
            onChange={(e) => changeDirection(e.target.value as OfferDirection)}
            aria-label={tr('Təkliflərin istiqaməti')}
          >
            {DIRECTIONS.map((item) => (
              <option key={item.value} value={item.value}>{tr(item.label)}</option>
            ))}
          </select>
          <select
            className={`${inputClass} sm:w-48`}
            value={status}
            onChange={(e) => changeStatus(e.target.value)}
            aria-label={tr('Statusa görə süz')}
          >
            {STATUS_FILTERS.map((item) => (
              <option key={item.value} value={item.value}>{tr(item.label)}</option>
            ))}
          </select>
        </div>
      </div>

      {message && <Alert tone="success" className="mb-4">{message}</Alert>}
      {listError && <Alert tone="error" className="mb-4">{listError}</Alert>}

      <div className={tableWrap}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className={theadRow}>
                <th className={th}>№</th>
                <th className={th}>{t('offerComponent.product')}</th>
                <th className={th}>{counterpartLabel}</th>
                <th className={th}>{t('offerComponent.common')}</th>
                <th className={th}>{t('offerComponent.price')}</th>
                <th className={th}>{t('offerComponent.totalPrice')}</th>
                <th className={th}>{tr('Status')}</th>
                <th className={th}>{t('offerComponent.date')}</th>
                <th className={`${th} text-right`}>{t('offerComponent.see')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 whitespace-nowrap">
              {listLoading && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin inline-block mr-2 text-brand" />
                    {tr('Yüklənir...')}
                  </td>
                </tr>
              )}
              {!listLoading && offers.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500 whitespace-normal">
                    {direction === 'incoming'
                      ? tr('Hələ sizə gələn təklif yoxdur.')
                      : tr('Hələ təklif göndərməmisiniz. Birjada məhsulun ətraflı səhifəsindən təklif göndərə bilərsiniz.')}
                  </td>
                </tr>
              )}
              {!listLoading &&
                offers.map((offer, i) => {
                  const unit = shortUnit(offer.unitName);
                  return (
                    <tr key={offer.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className={`${td} text-slate-400 font-mono`}>{(page - 1) * PAGE_SIZE + i + 1}</td>
                      <td className={td}>
                        <div className="font-semibold text-slate-900">{offer.productName || '—'}</div>
                        {offer.typeName && <div className="text-[11px] text-slate-400">{offer.typeName}</div>}
                      </td>
                      <td className={td}>{(direction === 'incoming' ? offer.buyerName : offer.sellerName) || '—'}</td>
                      <td className={`${td} font-mono`}>{formatQuantity(offer.quantity)} {unit}</td>
                      <td className={`${td} font-mono`}>
                        {formatMoney(offer.unitPrice)}
                        {unit && <span className="text-[11px] text-slate-400"> / {unit}</span>}
                      </td>
                      <td className={`${td} font-mono font-bold text-emerald-700`}>{formatMoney(offer.totalPrice)}</td>
                      <td className={td}><StatusBadge offer={offer} /></td>
                      <td className={`${td} text-xs text-slate-500 font-mono`}>{formatDate(offer.updatedAt || offer.createdAt)}</td>
                      <td className={`${td} text-right`}>
                        <button
                          type="button"
                          onClick={() => openDetails(offer.id)}
                          className={`${iconBtn} bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white`}
                          title={tr('Ətraflı bax')}
                          aria-label={tr('Ətraflı bax')}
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
    </div>
  );
};
