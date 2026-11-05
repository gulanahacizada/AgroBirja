// Məhsul API cavablarını göstərmək üçün köməkçi funksiyalar
import type React from 'react';

export const EMPTY_PRODUCT_IMAGE = '/assets/images/empty_product.svg';

/** Şəkil ünvanı (null → boş şəkil) */
export const productImage = (url?: string | null) => {
  if (!url) return EMPTY_PRODUCT_IMAGE;
  if (url.startsWith('http') || url.startsWith('/') || url.startsWith('data:')) return url;
  return '/' + url;
};

/** <img onError> — şəkil yüklənməsə boş şəklə keçir */
export const onImageError =
  (fallback: string = EMPTY_PRODUCT_IMAGE) =>
  (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (!img.src.endsWith(fallback)) img.src = fallback;
  };

/** "Kiloqram (kq)" → "kq"; mötərizə yoxdursa adın özü */
export const shortUnit = (unitName?: string | null) => {
  if (!unitName) return '';
  const match = unitName.match(/\(([^)]+)\)/);
  return match ? match[1] : unitName;
};

/** ISO tarix → 23.10.2026 */
export const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('az-AZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

/** ISO tarix → <input type="date"> üçün YYYY-MM-DD */
export const toDateInput = (value?: string | null) => {
  if (!value) return '';
  return value.slice(0, 10);
};

/** Miqdar formatı: 1000 → "1 000" */
export const formatQuantity = (value?: number | null) =>
  Number(value ?? 0).toLocaleString('az-AZ', { maximumFractionDigits: 2 });

/** Satılmış faiz (0–100) */
export const clampPercent = (value?: number | null) =>
  Math.min(100, Math.max(0, Math.round(Number(value ?? 0))));
