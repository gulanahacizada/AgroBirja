// Yeni dizayn üçün ortaq UI hissələri (Tailwind)
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { tr } from '../mockData/i18n';

/* ---------- Stil sabitləri ---------- */
export const inputClass =
  'w-full h-10 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition disabled:bg-slate-50 disabled:text-slate-500';
export const textareaClass =
  'w-full px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition resize-y';
export const labelClass = 'block text-xs font-semibold text-slate-700 mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-5 h-10 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-bold shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed';
export const btnAccent =
  'inline-flex items-center justify-center gap-2 px-5 h-10 rounded-lg bg-accent hover:bg-accent-dark text-white text-sm font-bold shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed';
export const btnOutline =
  'inline-flex items-center justify-center gap-2 px-5 h-10 rounded-lg border border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors disabled:opacity-60';

export const cardClass = 'bg-white rounded-2xl border border-slate-200/90 shadow-xs';

/* ---------- Səhifə konteyneri ---------- */
export const PageContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
);

/* ---------- Səhifə başlığı kartı (breadcrumb + başlıq) ---------- */
interface PageHeaderProps {
  title: React.ReactNode;
  breadcrumb?: { label: string; to?: string }[];
  eyebrow?: React.ReactNode;
  eyebrowIcon?: React.ElementType;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** 'hero' — yaşıl fonlu başlıq (Xəbərlər, Əlaqə) */
  variant?: 'card' | 'hero';
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  breadcrumb,
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  description,
  actions,
  variant = 'card',
}) => {
  const hero = variant === 'hero';
  return (
    <PageContainer className="pt-8">
      <div
        className={
          hero
            ? 'relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-brand-deep text-white shadow-md p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6'
            : `${cardClass} p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6`
        }
      >
        {hero && (
          <span
            aria-hidden="true"
            className="absolute -right-16 -top-16 w-72 h-72 rounded-full border-[32px] border-white/5 pointer-events-none"
          />
        )}
        <div className="min-w-0 relative">
          {breadcrumb && breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-3">
              <ol className={`flex flex-wrap items-center gap-1.5 text-xs ${hero ? 'text-emerald-100/80' : 'text-slate-500'}`}>
                <li>
                  <Link to="/" title={tr('AgroBirja.az - Ana səhifə')} className={hero ? 'hover:text-white' : 'hover:text-brand'}>
                    AgroBirja.az
                  </Link>
                </li>
                {breadcrumb.map((item, index) => (
                  <li key={index} className="flex items-center gap-1.5 min-w-0">
                    <span className={hero ? 'text-emerald-200/50' : 'text-slate-300'}>/</span>
                    {item.to ? (
                      <Link to={item.to} className={`${hero ? 'hover:text-white' : 'hover:text-brand'} truncate`}>{item.label}</Link>
                    ) : (
                      <span aria-current="page" className={`${hero ? 'text-white' : 'text-slate-700'} font-medium truncate`}>{item.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {eyebrow && (
            <div
              className={
                hero
                  ? 'inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/30 text-emerald-100 text-xs font-semibold border border-white/10 mb-3'
                  : 'flex items-center gap-2 text-emerald-700 text-xs font-bold tracking-wider uppercase mb-1.5'
              }
            >
              {EyebrowIcon && <EyebrowIcon className="w-4 h-4" />}
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight m-0 ${hero ? 'text-white' : 'text-slate-900'}`}>
            {title}
          </h1>
          {description && (
            <p className={`text-sm mt-2 max-w-2xl leading-relaxed m-0 ${hero ? 'text-emerald-50/90' : 'text-slate-500'}`}>{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3 shrink-0 relative">{actions}</div>}
      </div>
    </PageContainer>
  );
};

/* ---------- Səhifələmə ---------- */
interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  /** Ümumi nəticə sayı — verilərsə solda "1–10, cəmi 57" yazılır */
  totalCount?: number;
  /** Hazırkı səhifə ölçüsü (pageSize) */
  pageSize?: number;
  /** Verilərsə "Hər səhifədə" seçimi göstərilir */
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

type PageItem = number | 'start-gap' | 'end-gap';

/** Səhifə nömrələri: 1 … 4 5 6 … 20 (7-dən az səhifə varsa hamısı) */
const getPageItems = (page: number, totalPages: number): PageItem[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  let start = Math.max(2, page - 1);
  let end = Math.min(totalPages - 1, page + 1);
  if (page <= 3) { start = 2; end = 4; }
  if (page >= totalPages - 2) { start = totalPages - 3; end = totalPages - 1; }
  const items: PageItem[] = [1];
  if (start > 2) items.push('start-gap');
  for (let n = start; n <= end; n++) items.push(n);
  if (end < totalPages - 1) items.push('end-gap');
  items.push(totalPages);
  return items;
};

const pageBtnBase =
  'w-9 h-9 rounded-lg text-sm font-semibold transition-colors items-center justify-center disabled:cursor-not-allowed';
const pageArrowClass =
  'w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 flex items-center justify-center hover:border-brand hover:text-brand disabled:opacity-40 disabled:cursor-not-allowed';

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onChange,
  disabled,
  totalCount,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}) => {
  const hasInfo = typeof totalCount === 'number' && totalCount > 0 && typeof pageSize === 'number';
  const showControls = totalPages > 1;
  if (!showControls && !hasInfo) return null;

  const from = hasInfo ? (page - 1) * pageSize! + 1 : 0;
  const to = hasInfo ? Math.min(page * pageSize!, totalCount!) : 0;

  const controls = showControls && (
    <nav aria-label={tr('Səhifələr')} className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label={tr('Əvvəlki səhifə')}
        disabled={page <= 1 || disabled}
        onClick={() => onChange(Math.max(1, page - 1))}
        className={pageArrowClass}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      {getPageItems(page, totalPages).map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            aria-current={page === item ? 'page' : undefined}
            disabled={disabled}
            onClick={() => page !== item && onChange(item)}
            className={`${pageBtnBase} ${page === item ? 'inline-flex' : 'hidden sm:inline-flex'} ${
              page === item
                ? 'bg-brand text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand hover:text-brand'
            }`}
          >
            {item}
          </button>
        ) : (
          <span key={item} aria-hidden="true" className="hidden sm:inline-flex w-6 justify-center text-slate-400 select-none">
            …
          </span>
        )
      )}
      {/* Mobil: yalnız cari səhifə + "/ cəmi" */}
      <span className="sm:hidden text-sm text-slate-500 px-1">/ {totalPages}</span>
      <button
        type="button"
        aria-label={tr('Növbəti səhifə')}
        disabled={page >= totalPages || disabled}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        className={pageArrowClass}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );

  // Köhnə istifadə (yalnız nömrələr) — əvvəlki kimi ortada
  if (!hasInfo) {
    return <div className="flex items-center justify-center py-5">{controls}</div>;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-4">
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <span>
          {tr('{from}–{to}, cəmi {total}', { from, to, total: totalCount })}
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-2">
            <span className="whitespace-nowrap">{tr('Hər səhifədə')}</span>
            <select
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 pl-2.5 pr-7 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand disabled:opacity-60"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      {controls}
    </div>
  );
};

/* ---------- Modal ---------- */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, subtitle, children, footer, maxWidth = 'max-w-4xl' }) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-2xl w-full ${maxWidth} max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 bg-slate-50/80 sticky top-0 z-10">
          <div className="min-w-0">
            {subtitle && <span className="block text-[11px] font-bold uppercase tracking-wider text-brand">{subtitle}</span>}
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 m-0">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            title={tr('Bağla')}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80">{footer}</div>}
      </div>
    </div>
  );
};

/* ---------- Satış icrası zolağı ---------- */
export const ProgressBar: React.FC<{ percent: number; label?: React.ReactNode }> = ({ percent, label }) => (
  <div className="min-w-[110px]">
    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/60">
      <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }} />
    </div>
    <div className="text-[10px] text-slate-400 mt-1">{label ?? `${percent}%`}</div>
  </div>
);

/* ---------- Profil başlığı (şirkət səhifəsi və şəxsi kabinet) ---------- */
interface ProfileHeaderProps {
  name: React.ReactNode;
  avatar?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ name, avatar, subtitle, actions }) => (
  <div className={`${cardClass} overflow-hidden`}>
    <div className="h-32 sm:h-40 bg-gradient-to-r from-brand-deep via-brand to-[#0b7c69] relative">
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:22px_22px]" />
    </div>
    <div className="px-6 pb-6 -mt-14 flex flex-col sm:flex-row sm:items-start gap-4 relative">
      <div className="w-28 h-28 rounded-full bg-white p-1.5 shadow-md shrink-0 mx-auto sm:mx-0">{avatar}</div>
      <div className="flex-1 min-w-0 text-center sm:text-left sm:pt-[4.25rem]">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-tight m-0 truncate">{name}</h2>
        {subtitle && <div className="text-sm text-slate-500 mt-0.5">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap justify-center gap-2 sm:pt-[4.25rem]">{actions}</div>}
    </div>
  </div>
);

/* ---------- Tab menyusu ---------- */
interface TabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ElementType;
}

export function TabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className={`${cardClass} p-1.5 flex gap-1.5 overflow-x-auto no-scrollbar`} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
            active === tab.id ? 'bg-brand text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          {tab.icon && <tab.icon className="w-4 h-4" />}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Giriş / qeydiyyat kartı ---------- */
interface AuthCardProps {
  icon: React.ElementType;
  tone?: 'brand' | 'accent';
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AuthCard: React.FC<AuthCardProps> = ({ icon: Icon, tone = 'brand', title, subtitle, maxWidth = 'max-w-md', children, footer }) => (
  <div className="px-4 py-10 sm:py-14">
    <div className={`${maxWidth} mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden`}>
      <div className="flex items-center gap-3 px-6 sm:px-8 pt-6 pb-4 border-b border-slate-100">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
            tone === 'brand' ? 'bg-brand/10 text-brand' : 'bg-accent/10 text-accent'
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-slate-900 m-0">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 m-0 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="px-6 sm:px-8 py-6">{children}</div>
      {footer && <div className="px-6 sm:px-8 py-4 border-t border-slate-100 bg-slate-50/80 text-center">{footer}</div>}
    </div>
  </div>
);

/* ---------- Bildiriş qutuları ---------- */
export const Alert: React.FC<{ tone: 'error' | 'success'; children: React.ReactNode; className?: string }> = ({ tone, children, className = '' }) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className={`px-4 py-3 rounded-lg border text-sm ${
      tone === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
    } ${className}`}
  >
    {children}
  </div>
);
