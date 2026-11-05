import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../mockData/i18n';
import { useAgronom, Agronom } from '../contexts/AgronomContext';
import { PageHeader, PageContainer, Pagination } from '../components/ui';

const PAGE_SIZE = 10;

export const Agronoms: React.FC = () => {
  const { t, language } = useLanguage();
  const { getAgronoms, loading } = useAgronom();
  const [currentPage, setCurrentPage] = useState(1);
  const [items, setItems] = useState<Agronom[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getAgronoms(currentPage, PAGE_SIZE)
      .then((result) => {
        if (!active) return;
        setItems(result.items);
        setTotalPages(Math.max(1, result.totalPages));
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Aqronomları yükləmək mümkün olmadı.');
        }
      });
    return () => {
      active = false;
    };
  }, [currentPage, language, getAgronoms]);

  return (
    <>
      <PageHeader variant="hero" breadcrumb={[{ label: t('navigation.agronoms') }]} title={t('navigation.agronoms')} />

      <PageContainer className="py-6">
        {error && <div role="alert" className="text-red-600 text-center mb-5 text-sm">{error}</div>}
        {loading && <p className="text-center text-slate-500 text-sm">Yüklənir...</p>}
        {!loading && !error && items.length === 0 && <p className="text-center text-slate-500 text-sm">Məlumat tapılmadı.</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((agronom) => (
            <Link
              key={agronom.id}
              to={`/agronoms/${agronom.id}`}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-[5/4] bg-slate-100 overflow-hidden">
                <img
                  src={agronom.coverImageUrl || '/assets/images/user-add.png'}
                  alt={agronom.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 text-center">
                <span className="block font-bold text-slate-900 line-clamp-2 group-hover:text-brand">{agronom.title}</span>
                <small className="block text-xs text-slate-500 mt-1 line-clamp-2">{agronom.text}</small>
              </div>
            </Link>
          ))}
        </div>

        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} disabled={loading} />
      </PageContainer>
    </>
  );
};
