import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  DollarSign,
  Newspaper,
  Info,
  Mail,
  User,
  UserPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useLanguage, Language, tr } from '../mockData/i18n';
import { LiveCurrencyPopover } from './LiveCurrencyPopover';

interface HeaderProps {
  isLoggedIn: boolean;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'az', label: 'AZ' },
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
];

export const Header: React.FC<HeaderProps> = ({
  isLoggedIn,
  onOpenLogin,
  onOpenRegister,
  onLogout,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/home') {
      return location.pathname === '/' || location.pathname === '/home';
    }
    return location.pathname.startsWith(path);
  };

  // Menyu bəndləri (Üzvlər və Aqronomlar müvəqqəti gizlədilib)
  const menuItems: { path: string; label: string; icon: React.ElementType }[] = [
    { path: '/home', label: t('navigation.home'), icon: Home },
    { path: '/birja', label: t('navigation.birja'), icon: DollarSign },
    // { path: '/members', label: t('navigation.members'), icon: Building2 },
    // { path: '/agronoms', label: t('navigation.agronoms'), icon: Users },
    { path: '/news', label: t('navigation.news'), icon: Newspaper },
    { path: '/about', label: t('navigation.about'), icon: Info },
    { path: '/contact-us', label: t('contactUs'), icon: Mail },
  ];

  const pillClass = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
      active
        ? 'bg-brand text-white shadow-xs'
        : 'border border-slate-300 text-slate-700 hover:text-slate-900 hover:border-slate-400 bg-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs" aria-label="agrobirja.az">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        {/* Sol: loqo + dil + menyu */}
        <div className="flex items-center gap-5 xl:gap-7 min-w-0">
          <Link to="/home" title="AgroBirja.az" className="shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <img src="/assets/images/agrobirjalogo.png" alt="AgroBirja.az" className="h-10 w-auto" />
          </Link>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-500">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-1.5 py-0.5 transition-colors ${
                  language === lang.code
                    ? 'text-brand font-bold underline underline-offset-4 decoration-2 decoration-brand'
                    : 'hover:text-slate-900'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* Valyuta seçimi (canlı məzənnə API) */}
          <div className="hidden sm:flex items-center border-l border-slate-200 pl-3">
            <LiveCurrencyPopover />
          </div>

          <nav className="hidden xl:flex items-center gap-1.5 border-l border-slate-200 pl-4">
            {/* Masaüstündə "Ana səhifə" düyməsi yoxdur — loqo ana səhifəyə aparır (dizayndakı kimi) */}
            {menuItems.filter((item) => item.path !== '/home').map((item) => (
              <Link key={item.path} to={item.path} className={pillClass(isActive(item.path))}>
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Sağ: giriş/qeydiyyat və ya kabinet/çıxış */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {!isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-4 py-1.5 rounded-full bg-brand hover:bg-brand-dark text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline whitespace-nowrap">{t('login')}</span>
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className="px-4 py-1.5 rounded-full bg-accent hover:bg-accent-dark text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline whitespace-nowrap">{t('registration')}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/dashboard"
                title={tr('Şəxsi kabinet')}
                className="px-4 py-1.5 rounded-full bg-brand hover:bg-brand-dark text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline whitespace-nowrap">{t('dashboard')}</span>
              </Link>
              <button
                type="button"
                onClick={onLogout}
                title={tr('Çıxış')}
                className="px-4 py-1.5 rounded-full border border-slate-300 bg-white hover:border-slate-400 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline whitespace-nowrap">{t('exit')}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label={tr('Menyu')}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobil menyu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-brand-deep text-white px-4 py-3 space-y-1 shadow-lg border-t border-emerald-700">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`w-full px-3 py-2 rounded text-sm font-medium flex items-center gap-2.5 transition-colors ${
                isActive(item.path) ? 'bg-black/25 text-white font-bold' : 'hover:bg-white/10 text-emerald-100'
              }`}
            >
              <item.icon className="w-4 h-4 text-emerald-200" />
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="sm:hidden pt-3 mt-2 border-t border-emerald-700/60 text-slate-800">
            <LiveCurrencyPopover />
          </div>

          <div className="pt-3 mt-2 border-t border-emerald-700/60 flex items-center gap-2 text-xs">
            <span className="text-emerald-200">{t('changeLang')}:</span>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={`px-2 py-0.5 rounded ${
                  language === lang.code ? 'bg-white text-brand font-bold' : 'text-emerald-100'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
