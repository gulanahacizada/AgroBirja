import React from 'react';
import { ChevronUp } from 'lucide-react';
import { useLanguage, tr } from '../mockData/i18n';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-black text-slate-300 border-t border-slate-900" itemScope itemType="https://schema.org/WPFooter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 text-xs flex flex-col sm:flex-row items-center justify-between gap-3" role="contentinfo">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label={tr('Səhifə başına dön')}
            title={tr('Yuxarı qalx')}
            className="w-8 h-8 rounded-xs bg-accent hover:bg-accent-dark text-white flex items-center justify-center shadow-xs transition-colors shrink-0"
          >
            <ChevronUp className="w-5 h-5 stroke-[2.5]" />
          </button>
          <p className="m-0">
            © <span itemProp="copyrightYear">2018</span> - 2026 &nbsp; {t('rightsReserved')}.
          </p>
        </div>

        <div itemProp="copyrightHolder" itemScope itemType="https://schema.org/Organization">
          {tr('Created by')}{' '}
          <a href="#" title="TimeSoft" itemProp="url" className="text-accent font-bold hover:underline">
            <span itemProp="name">TimeSoft</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
