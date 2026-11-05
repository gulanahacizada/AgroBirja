import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Check, Loader2 } from 'lucide-react';
import { tr } from '../mockData/i18n';

export interface SearchableOption {
  id: number | string;
  name: string;
}

interface SearchableSelectProps {
  options: SearchableOption[];
  value: string | number | null | undefined;
  onChange: (value: string) => void;
  /** Boş seçim mətni (məs. "Rayon seçin") — seçiləndə dəyər təmizlənir */
  placeholder?: string;
  searchPlaceholder?: string;
  /** Düymənin stili (adi input kimi görünsün deyə inputClass ötürülür) */
  className?: string;
  required?: boolean;
  disabled?: boolean;
  loading?: boolean;
  /** Siyahı boş/xəta olanda göstərilən mətn */
  emptyText?: string;
  'aria-label'?: string;
  /** Açılanda çağırılır (məs. siyahı yüklənməyibsə yenidən sorğu atmaq üçün) */
  onOpen?: () => void;
}

// Axtarış üçün: böyük/kiçik hərf və Azərbaycan hərfləri fərq etməsin ("seki" → "Şəki")
const FOLD: Record<string, string> = { ə: 'e', ı: 'i', i̇: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u' };
const fold = (value: string) =>
  value
    .toLocaleLowerCase('az')
    .replace(/i̇/g, 'i')
    .replace(/[əışçğöü]/g, (ch) => FOLD[ch] ?? ch)
    .trim();

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  placeholder = tr('Seçin'),
  searchPlaceholder = tr('Axtar...'),
  className = '',
  required,
  disabled,
  loading,
  emptyText = tr('Nəticə tapılmadı'),
  onOpen,
  ...rest
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const current = value === null || value === undefined ? '' : String(value);
  const selected = options.find((option) => String(option.id) === current) ?? null;

  // İlk sətir — boş seçim (placeholder), sonra axtarışa uyğun seçimlər
  const filtered = useMemo(() => {
    const q = fold(query);
    // Sıra: yazılan hərflərlə dəqiq başlayanlar → sadələşdirilmiş hərflərlə başlayanlar → qalan uyğunluqlar
    const exact = query.trim().toLocaleLowerCase('az');
    const rank = (name: string) =>
      name.toLocaleLowerCase('az').startsWith(exact) ? 0 : fold(name).startsWith(q) ? 1 : 2;
    const list = q
      ? options
          .filter((option) => fold(option.name).includes(q))
          .sort((a, b) => rank(a.name) - rank(b.name))
      : options;
    return q ? list : [{ id: '', name: placeholder }, ...list];
  }, [options, query, placeholder]);

  const openList = () => {
    if (disabled) return;
    setOpen(true);
    setQuery('');
    onOpen?.();
  };

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const choose = (option: SearchableOption) => {
    onChange(String(option.id));
    close();
  };

  // Açılanda: axtarış sahəsinə fokus, seçilmiş elementi işıqlandır
  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const index = filtered.findIndex((option) => String(option.id) === current);
    setHighlight(index >= 0 ? index : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Axtarış yazılanda birinci nəticə işıqlanır (açılışda isə seçilmiş element işıqlı qalır)
  const firstQueryRender = useRef(true);
  useEffect(() => {
    if (firstQueryRender.current) {
      firstQueryRender.current = false;
      return;
    }
    if (query) setHighlight(0);
  }, [query]);

  // İşıqlanan element görünən sahədə qalsın
  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.children[highlight] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlight, open]);

  // Kənara klikləyəndə bağla
  useEffect(() => {
    if (!open) return;
    const handle = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close();
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (filtered[highlight]) choose(filtered[highlight]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      close();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(event) => {
          if (!open && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            openList();
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={rest['aria-label']}
        className={`${className} flex items-center justify-between gap-2 text-left disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
      >
        <span className={`truncate ${selected ? '' : 'text-slate-500'}`}>
          {selected ? selected.name : loading ? tr('Yüklənir...') : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Brauzerin form yoxlaması üçün (required) — görünməz input */}
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={current}
          onChange={() => undefined}
          className="absolute inset-x-0 bottom-0 h-px w-full opacity-0 pointer-events-none"
        />
      )}

      {open && (
        <div className="absolute z-40 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="p-2 border-b border-slate-100">
            <div className="flex items-center gap-2 px-2.5 h-9 rounded-md border border-slate-200 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listId}
                className="flex-1 min-w-0 text-sm bg-transparent focus:outline-none"
              />
            </div>
          </div>
          <ul id={listId} ref={listRef} role="listbox" className="max-h-60 overflow-y-auto py-1 text-sm">
            {loading && options.length === 0 ? (
              <li className="px-3 py-2.5 text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-brand" /> {tr('Yüklənir...')}
              </li>
            ) : filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-slate-500">{emptyText}</li>
            ) : (
              filtered.map((option, index) => {
                const isSelected = String(option.id) === current;
                const isEmpty = option.id === '';
                return (
                  <li
                    key={`${option.id}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlight(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(option)}
                    className={`px-3 py-2 cursor-pointer flex items-center justify-between gap-2 ${
                      index === highlight ? 'bg-emerald-50' : ''
                    } ${isSelected ? 'font-semibold text-brand-deep' : isEmpty ? 'text-slate-500' : 'text-slate-700'}`}
                  >
                    <span className="truncate">{option.name}</span>
                    {isSelected && !isEmpty && <Check className="w-4 h-4 text-brand shrink-0" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
