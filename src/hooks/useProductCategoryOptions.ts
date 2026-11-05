import { useEffect, useState } from 'react';
import { useProduct, ProductOption } from '../contexts/ProductContext';
import { useLanguage, tr } from '../mockData/i18n';

export interface OptionsState {
  items: ProductOption[];
  loading: boolean;
  error: string;
}

const EMPTY: OptionsState = { items: [], loading: false, error: '' };

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

/**
 * Kateqoriya → alt kateqoriya → növ kaskad seçimləri (Birja filtri və profil formu üçün).
 * - Kateqoriyalar: GET ProductCategory
 * - Alt kateqoriyalar: yalnız kateqoriya seçiləndə, GET ProductSubCategory/by-category/{categoryId}
 * - Növlər: kateqoriya seçiləndə, GET ProductType?categoryId=&subCategoryId=
 *   (loadAllTypes=true olduqda kateqoriya seçilməyəndə də bütün növlər yüklənir — Birja filtri üçün)
 * enabled=false olduqda heç bir sorğu atılmır (məs. form bağlı olanda).
 * Bütün sorğular Accept-Language ilə gedir; dil dəyişəndə yenidən yüklənir.
 */
export const useProductCategoryOptions = (
  categoryId: string,
  subCategoryId: string,
  loadAllTypes = false,
  enabled = true
) => {
  const { getCategories, getSubCategories, getProductTypes } = useProduct();
  const { language } = useLanguage();

  const [categories, setCategories] = useState<OptionsState>({ ...EMPTY, loading: true });
  const [subCategories, setSubCategories] = useState<OptionsState>(EMPTY);
  const [types, setTypes] = useState<OptionsState>(EMPTY);

  // Kateqoriyalar
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setCategories((prev) => ({ ...prev, loading: true, error: '' }));
    getCategories()
      .then((items) => active && setCategories({ items, loading: false, error: '' }))
      .catch((error: unknown) =>
        active && setCategories({ items: [], loading: false, error: errorText(error, tr('Kateqoriyalar yüklənmədi.')) })
      );
    return () => {
      active = false;
    };
  }, [getCategories, language, enabled]);

  // Alt kateqoriyalar — seçilmiş kateqoriyanın id-si ilə
  useEffect(() => {
    if (!enabled || !categoryId) {
      setSubCategories(EMPTY);
      return;
    }
    let active = true;
    setSubCategories({ items: [], loading: true, error: '' });
    getSubCategories(categoryId)
      .then((items) => active && setSubCategories({ items, loading: false, error: '' }))
      .catch((error: unknown) =>
        active && setSubCategories({ items: [], loading: false, error: errorText(error, tr('Məhsullar yüklənmədi.')) })
      );
    return () => {
      active = false;
    };
  }, [categoryId, getSubCategories, language, enabled]);

  // Növlər — categoryId və (seçilibsə) subCategoryId parametrləri ilə
  useEffect(() => {
    if (!enabled || (!categoryId && !loadAllTypes)) {
      setTypes(EMPTY);
      return;
    }
    let active = true;
    setTypes({ items: [], loading: true, error: '' });
    getProductTypes({ categoryId: categoryId || undefined, subCategoryId: subCategoryId || undefined })
      .then((items) => active && setTypes({ items, loading: false, error: '' }))
      .catch((error: unknown) =>
        active && setTypes({ items: [], loading: false, error: errorText(error, tr('Növlər yüklənmədi.')) })
      );
    return () => {
      active = false;
    };
  }, [categoryId, subCategoryId, loadAllTypes, getProductTypes, language, enabled]);

  return { categories, subCategories, types };
};

/** Select-in ilk (boş) seçiminin mətni */
export const optionsPlaceholder = (
  state: OptionsState,
  placeholder: string,
  disabledText?: string | false
) => {
  if (disabledText) return disabledText;
  if (state.loading) return tr('Yüklənir...');
  if (state.error) return tr('Yüklənmədi');
  if (state.items.length === 0) return tr('{placeholder} (siyahı boşdur)', { placeholder });
  return placeholder;
};
