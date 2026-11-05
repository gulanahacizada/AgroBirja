import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, tr } from '../mockData/i18n';
import { Information, useInformation } from '../contexts/InformationContext';
import { Newspaper, CalendarDays, Eye, ArrowRight } from 'lucide-react';
import { PageHeader, PageContainer, Pagination } from '../components/ui';
import { isNotFound } from '../hooks/useApi';

const PAGE_SIZE = 10;

export const News: React.FC = () => {
  const { t, language } = useLanguage();
  const { getInformation, loading } = useInformation();
  const [currentPage, setCurrentPage] = useState(1);
  const [items, setItems] = useState<Information[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getInformation(currentPage, PAGE_SIZE)
      .then((result) => {
        if (!active) return;
        setItems(result.items);
        setTotalPages(Math.max(1, result.totalPages));
      })
      .catch((requestError) => {
        if (!active) return;
        if (isNotFound(requestError)) {
          setItems([]);
          setTotalPages(1);
        } else {
          setError(requestError instanceof Error ? requestError.message : tr('Xəbərləri yükləmək mümkün olmadı.'));
        }
      });
    return () => {
      active = false;
    };
  }, [currentPage, language, getInformation]);

  return (
    <>
      <PageHeader
        variant="hero"
        breadcrumb={[{ label: t('navigation.news') }]}
        eyebrow={tr('AgroBirja • Aqrar informasiya')}
        eyebrowIcon={Newspaper}
        title={t('navigation.news')}
        description={tr('Kənd təsərrüfatı xəbərləri, subsidiyalar və bazar analitikası.')}
      />

      <PageContainer className="py-6">
        {error && <div role="alert" className="text-red-600 text-center mb-5 text-sm">{error}</div>}
        {loading && <p className="text-center text-slate-500 text-sm">{tr('Yüklənir...')}</p>}
        {!loading && !error && items.length === 0 && <p className="text-center text-slate-500 text-sm">{tr('Məlumat tapılmadı.')}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((news) => (
            <Link
              key={news.id}
              to={`/news/${news.id}`}
              title={news.title}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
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
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-3 text-xs text-slate-400 mb-2.5">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5" />
                    {new Date(news.createdAt).toLocaleDateString(language)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    {news.viewCount}
                  </span>
                </div>
                <span className="text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-brand transition-colors">
                  {news.title}
                </span>
                <span className="mt-auto pt-4 text-xs font-bold text-brand flex items-center gap-1">
                  {tr('Oxu')} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} disabled={loading} />
      </PageContainer>
    </>
  );
};
