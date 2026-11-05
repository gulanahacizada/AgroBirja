import React from 'react';
import { Link } from 'react-router-dom';
import { ProgressBar } from './ui';
import { useCurrency } from '../contexts/CurrencyContext';
import type { ProductDetails } from '../contexts/ProductContext';
import { clampPercent, formatDate, formatQuantity, shortUnit } from '../utils/productHelpers';
import { tr } from '../mockData/i18n';

type SpecsProduct = Partial<ProductDetails>;

const labelCell = 'py-2.5 px-4 font-semibold text-slate-600 bg-slate-50/60 w-2/5 align-top';
const valueCell = 'py-2.5 px-4 text-slate-800';

/** Məhsulun göstəriciləri cədvəli (API: Product/{id} və ya Product/{id}/edit) */
export const ProductSpecsTable: React.FC<{
  product: SpecsProduct;
  showSeller?: boolean;
  onSellerClick?: () => void;
}> = ({ product, showSeller = true, onSellerClick }) => {
  const { formatMoney } = useCurrency();
  const unit = shortUnit(product.unitName);

  const rows: { label: string; value: React.ReactNode }[] = [];

  if (showSeller && product.sellerName) {
    rows.push({
      label: tr('Satıcı'),
      value: product.sellerId ? (
        <Link
          to={`/companyInfo/profile/${product.sellerId}`}
          onClick={onSellerClick}
          className="font-bold text-brand hover:underline"
        >
          {product.sellerName} ↗
        </Link>
      ) : (
        product.sellerName
      ),
    });
    if (product.sellerPhone) rows.push({ label: tr('Əlaqə nömrəsi'), value: <a href={`tel:${product.sellerPhone}`} className="hover:text-brand">{product.sellerPhone}</a> });
    if (product.sellerEmail) rows.push({ label: tr('E-poçt'), value: <a href={`mailto:${product.sellerEmail}`} className="hover:text-brand break-all">{product.sellerEmail}</a> });
    if (product.sellerAddress) rows.push({ label: tr('Ünvan'), value: product.sellerAddress });
  }

  if (product.categoryName) rows.push({ label: tr('Kateqoriya'), value: product.categoryName });
  // Alt kateqoriya: API-də productName alt kateqoriyanın adıdır (productSubCategoryId);
  // backend ayrıca subCategoryName qaytararsa o göstərilir, fərqli productName isə "Məhsul" kimi əlavə olunur.
  const subCategoryName = product.subCategoryName || product.productName;
  if (subCategoryName) rows.push({ label: tr('Alt kateqoriya'), value: subCategoryName });
  if (product.subCategoryName && product.productName && product.productName !== product.subCategoryName)
    rows.push({ label: tr('Məhsul'), value: product.productName });
  if (product.typeName) rows.push({ label: tr('Növ'), value: product.typeName });
  if (product.qualityName) rows.push({ label: tr('Keyfiyyət'), value: product.qualityName });
  if (product.packagingName) rows.push({ label: tr('Qablaşdırma'), value: product.packagingName });
  if (product.caliberName) rows.push({ label: tr('Kalibr'), value: product.caliberName });
  if (product.economicRegionName) rows.push({ label: tr('Rayon'), value: product.economicRegionName });
  if (product.pricePerUnit !== undefined)
    rows.push({
      label: tr('Qiymət'),
      value: (
        <>
          <span className="font-bold text-emerald-700 font-mono">{formatMoney(product.pricePerUnit)}</span>
          {unit && <span className="text-slate-500"> / {unit}</span>}
        </>
      ),
    });
  if (product.harvestDate) rows.push({ label: tr('Yığım tarixi'), value: formatDate(product.harvestDate) });
  if (product.storageDate) rows.push({ label: tr('Saxlanma tarixi'), value: formatDate(product.storageDate) });
  if (product.createdAt) rows.push({ label: tr('Yerləşdirilmə tarixi'), value: formatDate(product.createdAt) });

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full text-sm">
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.label}>
              <td className={labelCell}>{row.label}:</td>
              <td className={valueCell}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/** Ümumi həcm / satılmış / qalıq qutusu */
export const ProductVolumeBox: React.FC<{ product: SpecsProduct }> = ({ product }) => {
  const unit = shortUnit(product.unitName);
  const quantity = Number(product.quantity ?? 0);
  const percent = clampPercent(product.soldPercent);
  const sold = product.soldQuantity ?? (quantity * percent) / 100;
  const left = Math.max(quantity - sold, 0);

  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-sm">
      <div className="flex justify-between gap-3">
        <span className="text-slate-500">{tr('Ümumi həcm:')}</span>
        <span className="font-bold">{formatQuantity(quantity)} {unit}</span>
      </div>
      <div className="flex justify-between gap-3">
        <span className="text-slate-500">{tr('Satılmış:')}</span>
        <span className="font-bold text-brand">{formatQuantity(sold)} {unit}</span>
      </div>
      <div className="flex justify-between gap-3 pb-1">
        <span className="text-slate-500">{tr('Qalıq:')}</span>
        <span className="font-bold text-accent">{formatQuantity(left)} {unit}</span>
      </div>
      <ProgressBar percent={percent} label={`${percent} %`} />
    </div>
  );
};
