import React, { useEffect } from 'react';
import { useLookup, LookupKey, LookupItem } from '../contexts/LookupContext';
import { useLanguage, tr } from '../mockData/i18n';
import { SearchableSelect } from './SearchableSelect';

interface LookupSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value' | 'children'> {
  /** Hansı API siyahısı: qualities | packagings | units | regions */
  lookup: LookupKey;
  value: string | number | null | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Siyahıda olmayan cari dəyər (məs. redaktə zamanı API-dən gələn ad) */
  current?: LookupItem | null;
  /** İçində axtarış olan seçim qutusu (uzun siyahılar üçün, məs. rayonlar) */
  searchable?: boolean;
  /** Axtarış sahəsinin mətni */
  searchPlaceholder?: string;
}

/**
 * Seçim siyahısı — select göstəriləndə uyğun Lookup API-yə sorğu atır
 * (Accept-Language ilə; eyni dildə təkrar sorğu atılmır, xəta olubsa fokusda yenidən cəhd edir).
 */
export const LookupSelect: React.FC<LookupSelectProps> = ({
  lookup,
  value,
  onChange,
  placeholder = tr('Seçin'),
  current,
  onFocus,
  searchable = false,
  searchPlaceholder = tr('Axtar...'),
  ...rest
}) => {
  const { lookups, loadLookup } = useLookup();
  const { language } = useLanguage();
  const state = lookups[lookup];

  useEffect(() => {
    loadLookup(lookup).catch(() => undefined);
  }, [lookup, language, loadLookup]);

  const handleFocus = (e: React.FocusEvent<HTMLSelectElement>) => {
    if (state.error || (!state.loading && state.items.length === 0)) {
      loadLookup(lookup, true).catch(() => undefined);
    }
    onFocus?.(e);
  };

  const items =
    current && current.id && !state.items.some((item) => item.id === current.id)
      ? [...state.items, current]
      : state.items;

  const firstLabel = state.loading && state.items.length === 0
    ? tr('Yüklənir...')
    : state.error && state.items.length === 0
      ? tr('Yüklənmədi — yenidən klikləyin')
      : placeholder;

  if (searchable) {
    return (
      <SearchableSelect
        options={items}
        value={value}
        onChange={onChange}
        placeholder={state.error && state.items.length === 0 ? tr('Yüklənmədi — yenidən klikləyin') : placeholder}
        searchPlaceholder={searchPlaceholder}
        className={rest.className}
        required={rest.required}
        disabled={rest.disabled}
        loading={state.loading}
        emptyText={state.error && state.items.length === 0 ? state.error : tr('Nəticə tapılmadı')}
        aria-label={rest['aria-label']}
        onOpen={() => {
          if (state.error || (!state.loading && state.items.length === 0)) {
            loadLookup(lookup, true).catch(() => undefined);
          }
        }}
      />
    );
  }

  return (
    <select
      {...rest}
      value={value === null || value === undefined ? '' : String(value)}
      onChange={(e) => onChange(e.target.value)}
      onFocus={handleFocus}
      title={state.error || rest.title}
    >
      <option value="">{firstLabel}</option>
      {items.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </select>
  );
};
