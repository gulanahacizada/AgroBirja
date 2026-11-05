import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { mockMembers } from '../mockData/mockData';
import { useLanguage } from '../mockData/i18n';
import { PageHeader, PageContainer, Pagination } from '../components/ui';

export const Members: React.FC = () => {
  const { t } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const totalPages = Math.ceil(mockMembers.length / itemsPerPage) || 1;
  const paginatedMembers = mockMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      <PageHeader breadcrumb={[{ label: t('navigation.members') }]} title={t('navigation.members')} />

      <PageContainer className="py-6">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {paginatedMembers.map((member) => (
            <Link
              key={member.id}
              to={`/companyInfo/profile/${member.id}`}
              title={member.name}
              className="group bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-[5/3] bg-white border-b border-slate-100 p-4 flex items-center justify-center">
                <img src={member.avatar || '/assets/images/noLogo.jpg'} alt={member.name} className="max-w-full max-h-full object-contain" />
              </div>
              <div className="p-4 text-center">
                <span className="block font-bold text-slate-900 uppercase truncate group-hover:text-brand">{member.name}</span>
              </div>
            </Link>
          ))}
        </div>

        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
      </PageContainer>
    </>
  );
};
