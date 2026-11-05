import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { PageHeader, PageContainer, Pagination, ProgressBar, cardClass } from '../components/ui';
import { mockProductStats } from '../mockData/mockData';
import { useLanguage } from '../mockData/i18n';
import { useCurrency } from '../contexts/CurrencyContext';

export const BirjaTop: React.FC = () => {
  const { t } = useLanguage();
  const { formatMoney } = useCurrency();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(mockProductStats.length / itemsPerPage) || 1;
  const paginatedList = mockProductStats.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: t('navigation.birja'), to: '/birja' }, { label: t('onSale') }]}
        eyebrow={t('onSale')}
        eyebrowIcon={ShoppingCart}
        title={t('agroBirja')}
      />

      <PageContainer className="py-6">
        <div className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/80 text-slate-600 text-xs font-bold border-b border-slate-200 uppercase whitespace-nowrap">
                  <th className="py-3.5 px-4 font-semibold">{t('product')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('type')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('downPrice')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('upPrice')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('quantity')}</th>
                  <th className="py-3.5 px-4 font-semibold">{t('sale')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedList.map((item, index) => {
                  const percent = Math.round((item.sell * 100) / item.common);
                  return (
                    <tr key={index} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{item.category?.name}</td>
                      <td className="py-3.5 px-4 text-slate-600">{item.kind?.name}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-accent">
                        {formatMoney(item.min_price)} / {item.unit?.name}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-[#00a884]">
                        {formatMoney(item.max_price)} / {item.unit?.name}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-slate-900">
                        {item.common.toLocaleString()} {item.unit?.name}
                      </td>
                      <td className="py-3.5 px-4">
                        <ProgressBar percent={percent} label={`${percent} %`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100">
            <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
          </div>
        </div>
      </PageContainer>
    </>
  );
};
