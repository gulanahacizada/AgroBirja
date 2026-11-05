import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage, tr } from '../mockData/i18n';
import { Information, useInformation } from '../contexts/InformationContext';
import { CalendarDays, Eye } from 'lucide-react';
import { PageContainer, cardClass } from '../components/ui';
import { isNotFound } from '../hooks/useApi';

export const NewDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { getInformation, getInformationById, loading } = useInformation();
  const [news, setNews] = useState<Information | null>(null);
  const [otherNews, setOtherNews] = useState<Information[]>([]);
  const [error, setError] = useState('');
  const [otherNewsError, setOtherNewsError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setNews(null);
    setOtherNews([]);
    setError('');
    setOtherNewsError('');
    getInformationById(id)
      .then((result) => {
        if (active) setNews(result);
      })
      .catch((requestError) => {
        if (active) setError(isNotFound(requestError) ? tr('Xəbər tapılmadı.') : requestError instanceof Error ? requestError.message : tr('Xəbəri yükləmək mümkün olmadı.'));
      });
    getInformation(1, 10)
      .then((result) => {
        if (active) setOtherNews(result.items.filter((item) => String(item.id) !== id));
      })
      .catch((requestError) => {
        if (active && !isNotFound(requestError)) setOtherNewsError(requestError instanceof Error ? requestError.message : tr('Digər xəbərləri yükləmək mümkün olmadı.'));
      });
    return () => {
      active = false;
    };
  }, [id, language, getInformation, getInformationById]);

  if (error) return <div role="alert" className="max-w-7xl mx-auto px-4 py-16 text-center text-red-600">{error}</div>;
  if (!news) return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">{loading ? tr('Yüklənir...') : tr('Xəbər tapılmadı.')}</div>;

  return (
    <PageContainer className="py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <article className={`${cardClass} overflow-hidden lg:col-span-8 xl:col-span-9`}>
          <div className="p-6 sm:p-8 pb-5">
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <li><Link to="/" title={tr('AgroBirja.az - Ana səhifə')} className="hover:text-brand">AgroBirja.az</Link></li>
                <li className="text-slate-300">/</li>
                <li><Link to="/news" title={tr('Xəbərlər')} className="hover:text-brand">{t('navigation.news')}</Link></li>
                <li className="text-slate-300">/</li>
                <li aria-current="page" className="text-slate-700 font-medium line-clamp-1">{news.title}</li>
              </ol>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight m-0">{news.title}</h1>
            <div className="flex items-center gap-5 mt-4 text-sm">
              <time className="flex items-center gap-1.5 font-semibold text-brand">
                <CalendarDays className="w-4 h-4" />
                {new Date(news.createdAt).toLocaleDateString(language)}
              </time>
              <span className="flex items-center gap-1.5 text-slate-500">
                <Eye className="w-4 h-4" />
                {news.viewCount}
              </span>
            </div>
          </div>
          {news.imageUrl && (
            <figure className="m-0 w-full h-64 sm:h-[420px] overflow-hidden bg-slate-100">
              <img src={news.imageUrl} alt={news.title} className="w-full h-full object-cover" />
            </figure>
          )}
          <div className="p-6 sm:p-8 text-base text-slate-700 leading-relaxed whitespace-pre-line">{news.text}</div>
        </article>

        <aside className={`${cardClass} p-5 lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24`}>
          <h2 className="text-base font-extrabold text-slate-900 mb-4">{t('navigation.news')}</h2>
          {otherNewsError && <p role="alert" className="text-red-600 text-sm">{otherNewsError}</p>}
          <div className="space-y-4">
            {otherNews.map((item) => (
              <Link key={item.id} to={`/news/${item.id}`} className="group flex gap-3">
                {item.imageUrl && (
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-800 leading-snug line-clamp-2 group-hover:text-brand">{item.title}</span>
                  <small className="block text-xs text-slate-400 mt-1">{new Date(item.createdAt).toLocaleDateString(language)}</small>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </PageContainer>
  );
};
