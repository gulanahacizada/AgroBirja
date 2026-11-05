import React, { useEffect, useState } from 'react';
import { tr } from '../mockData/i18n';

// Loqo / profil şəkli olmayanda göstərilən səliqəli defolt loqo:
// adın baş hərfləri, saytın palitrasından açıq fon (hər ad üçün həmişə eyni rəng).

// Şirkət növünü bildirən sözlər baş hərflərə daxil edilmir ("Aqro MMC" → "A")
const LEGAL_SUFFIXES = new Set(['mmc', 'asc', 'qsc', 'ltd', 'llc', 'inc', 'ooo', 'oao', 'zao', 'mtk', 'fk', 'kt']);

const PALETTE = [
  { bg: '#e6f4f1', fg: '#006859', ring: '#b7e0d8' }, // brand
  { bg: '#e0f2fe', fg: '#075985', ring: '#bae6fd' }, // sky
  { bg: '#fef3c7', fg: '#92400e', ring: '#fde68a' }, // amber
  { bg: '#ede9fe', fg: '#5b21b6', ring: '#ddd6fe' }, // violet
  { bg: '#fce7f3', fg: '#9d174d', ring: '#fbcfe8' }, // rose
  { bg: '#ecfccb', fg: '#3f6212', ring: '#d9f99d' }, // lime
  { bg: '#e0e7ff', fg: '#3730a3', ring: '#c7d2fe' }, // indigo
  { bg: '#ffedd5', fg: '#9a3412', ring: '#fed7aa' }, // orange
];

/** "Gulana Hacızada Nesib" → "GH", "Aqro MMC" → "A", "" → "" */
export const getInitials = (name?: string | null) => {
  const words = String(name ?? '')
    .replace(/["«»“”'()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((word) => !LEGAL_SUFFIXES.has(word.toLocaleLowerCase('az').replace(/\./g, '')));
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toLocaleUpperCase('az');
};

const pickColor = (name?: string | null) => {
  const text = String(name ?? '');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
};

interface InitialsAvatarProps {
  /** Şəkil ünvanı — yoxdursa və ya yüklənməsə baş hərflər göstərilir */
  src?: string | null;
  /** Ad (baş hərflər və rəng ondan götürülür) */
  name?: string | null;
  /** Ölçü və forma: məs. "w-9 h-9 rounded-lg" */
  className?: string;
  /** Baş hərflərin şrift ölçüsü: məs. "text-xs", "text-3xl" */
  textClassName?: string;
  alt?: string;
}

export const InitialsAvatar: React.FC<InitialsAvatarProps> = ({
  src,
  name,
  className = 'w-9 h-9 rounded-lg',
  textClassName = 'text-xs',
  alt,
}) => {
  const [failed, setFailed] = useState(false);

  // Şəkil dəyişəndə yenidən cəhd et
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt ?? name ?? ''}
        onError={() => setFailed(true)}
        className={`${className} object-cover bg-white`}
      />
    );
  }

  const initials = getInitials(name);
  const color = pickColor(name);

  return (
    <span
      role="img"
      aria-label={alt ?? name ?? tr('Loqo')}
      title={name ?? undefined}
      className={`${className} inline-flex items-center justify-center font-bold select-none shrink-0 overflow-hidden`}
      style={{ backgroundColor: color.bg, color: color.fg, boxShadow: `inset 0 0 0 1px ${color.ring}` }}
    >
      {initials ? (
        <span className={`${textClassName} leading-none tracking-wide`}>{initials}</span>
      ) : (
        // Ad da yoxdursa — sadə bina ikonu
        <svg viewBox="0 0 24 24" className="w-1/2 h-1/2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 21h18" />
          <path d="M5 21V7l7-4 7 4v14" />
          <path d="M9 21v-6h6v6" />
          <path d="M9 10h.01M15 10h.01" />
        </svg>
      )}
    </span>
  );
};
