import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../mockData/i18n';
import { useAgronom, Agronom } from '../contexts/AgronomContext';
import { CalendarDays } from 'lucide-react';
import { PageContainer, cardClass } from '../components/ui';

export const AgronomDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { getAgronomById, loading } = useAgronom();
  const [agronom, setAgronom] = useState<Agronom | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    setAgronom(null);
    setError('');
    getAgronomById(id)
      .then((result) => {
        if (active) setAgronom(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Məlumatı yükləmək mümkün olmadı.');
      });
    return () => {
      active = false;
    };
  }, [id, language, getAgronomById]);

  if (error) return <div role="alert" className="max-w-7xl mx-auto px-4 py-16 text-center text-red-600">{error}</div>;
  if (!agronom) return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">{loading ? 'Yüklənir...' : 'Məlumat tapılmadı.'}</div>;

  return (
    <PageContainer className="py-8">
      <article className={`${cardClass} overflow-hidden`}>
        <div className="p-6 sm:p-8 pb-5">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <li><Link to="/" title="AgroBirja.az - Ana səhifə" className="hover:text-brand">AgroBirja.az</Link></li>
              <li className="text-slate-300">/</li>
              <li><Link to="/agronoms" title="Aqronomlar" className="hover:text-brand">{t('navigation.agronoms')}</Link></li>
              <li className="text-slate-300">/</li>
              <li aria-current="page" className="text-slate-700 font-medium line-clamp-1">{agronom.title}</li>
            </ol>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight m-0">{agronom.title}</h1>
          <time className="flex items-center gap-1.5 mt-4 text-sm font-semibold text-brand">
            <CalendarDays className="w-4 h-4" />
            {new Date(agronom.date).toLocaleDateString(language)}
          </time>
        </div>
        {agronom.coverImageUrl && (
          <figure className="m-0 w-full h-64 sm:h-[420px] overflow-hidden bg-slate-100">
            <img src={agronom.coverImageUrl} alt={agronom.title} className="w-full h-full object-cover" />
          </figure>
        )}
        <div className="p-6 sm:p-8 text-base text-slate-700 leading-relaxed">
          <div className="whitespace-pre-line">{agronom.text}</div>
          {agronom.videoUrl && <video className="w-full mt-5 rounded-xl" controls src={agronom.videoUrl}>{agronom.title}</video>}
        </div>
      </article>
    </PageContainer>
  );
};
