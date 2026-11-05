import React, { createContext, useCallback, useContext, useRef } from "react";
import type { AxiosRequestConfig } from "axios";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS, STORAGE_KEYS } from "../utils/constants";
import type { PaginatedResult } from "./AgronomContext";

/* ------------------------------------------------------------------ */
/*  Tiplər                                                             */
/* ------------------------------------------------------------------ */

/** Şəxsi kabinet → Məhsullarım siyahısının elementi (GET Product/my) */
export interface MyProductListItem {
  id: number;
  productCategoryId: number;
  categoryName: string;
  productSubCategoryId: number;
  productName: string;
  typeName: string;
  pricePerUnit: number;
  quantity: number;
  unitName: string;
  soldPercent: number;
  imageUrl: string | null;
  createdAt: string;
}

/** Birja siyahısının elementi (GET Product) */
export interface PublicProductListItem extends MyProductListItem {
  sellerId: number;
  sellerName: string;
  sellerAvatarUrl: string | null;
  economicRegionName: string;
}

/** Birja → Ətraflı (GET Product/{id}) */
export interface ProductDetails {
  id: number;
  imageUrl: string | null;
  productCategoryId: number;
  productSubCategoryId: number;
  productTypeId: number;
  categoryName: string;
  /** Alt kateqoriyanın adı (backend ayrıca qaytarırsa; yoxdursa productName alt kateqoriyadır) */
  subCategoryName?: string | null;
  productName: string;
  typeName: string;
  qualityName: string | null;
  packagingName: string | null;
  caliberName: string | null;
  unitName: string;
  economicRegionId: number;
  economicRegionName: string;
  quantity: number;
  soldQuantity: number;
  soldPercent: number;
  pricePerUnit: number;
  harvestDate: string | null;
  storageDate: string | null;
  description: string | null;
  createdAt: string;
  sellerId: number;
  sellerName: string;
  sellerAvatarUrl: string | null;
  sellerPhone: string | null;
  sellerEmail: string | null;
  sellerAddress: string | null;
}

/**
 * Profil → məhsula ətraflı baxış və redaktə formunu doldurmaq üçün (GET Product/{id}/edit).
 * Cavabın dəqiq strukturu backend-dən gələndə bu tip dəqiqləşdiriləcək.
 */
export type ProductEditData = Partial<ProductDetails> & {
  id: number;
  [key: string]: unknown;
};

/** Məhsul yaratma / redaktə payload-u (POST Product, PUT Product/{id}) */
export interface ProductDescription {
  languageCode: "az" | "en" | "ru";
  description: string;
}

export interface ProductPayload {
  productCategoryId: number;
  productSubCategoryId: number;
  productTypeId: number;
  qualityId: number | null;
  packagingId: number | null;
  caliberId: number | null;
  unitOfMeasureId: number;
  economicRegionId: number;
  quantity: number;
  pricePerUnit: number;
  /** YYYY-MM-DD */
  harvestDate: string | null;
  /** YYYY-MM-DD */
  storageDate: string | null;
  imageUrl: string | null;
  descriptions: ProductDescription[];
}

/** Xəritənin yanındakı "Satışda" cədvəlinin sətri — GET Product/region-summary */
export interface RegionSummaryItem {
  productCategoryId: number;
  categoryName: string;
  productSubCategoryId: number;
  productName: string;
  unitName: string;
  /** Satışda olan ümumi miqdar */
  totalQuantity: number;
  minPrice: number;
  maxPrice: number;
  /** Məhsulu satışa çıxaran şirkətlərin sayı */
  sellerCount: number;
  /** Lotların sayı */
  productCount: number;
}

export interface RegionSummary {
  regionId: number | null;
  regionName: string | null;
  items: RegionSummaryItem[];
}

/** Kateqoriya / alt kateqoriya / növ seçimləri */
export interface ProductOption {
  id: number;
  name: string;
}

/** Birja filtrləri (GET Product query parametrləri) */
export interface PublicProductFilters {
  categoryId?: number | string | null;
  subCategoryId?: number | string | null;
  productTypeId?: number | string | null;
  sellerId?: number | string | null;
  economicRegionId?: number | string | null;
  /** YYYY-MM-DD */
  dateFrom?: string | null;
  /** YYYY-MM-DD */
  dateTo?: string | null;
  page?: number;
  pageSize?: number;
}

/* ------------------------------------------------------------------ */
/*  Köməkçilər                                                         */
/* ------------------------------------------------------------------ */

/** Seçilmiş dil (i18n `language` açarı ilə localStorage-da saxlayır) */
const getLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || "az";
  } catch {
    return "az";
  }
};

/** GET sorğuları üçün Accept-Language başlığı */
const withLanguage = (config: AxiosRequestConfig = {}): AxiosRequestConfig => ({
  ...config,
  headers: { ...(config.headers || {}), "Accept-Language": getLanguage() },
});

/** Boş filtrləri (undefined, null, "") sorğuya qoşmur */
const cleanParams = (params: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );

/** Cavabı [{ id, name }] siyahısına çevirir (massiv, { items } və ya { data }) */
const parseOptions = (response: unknown): ProductOption[] => {
  const wrapped = response as { items?: unknown; data?: unknown } | null;
  const list = Array.isArray(response)
    ? response
    : Array.isArray(wrapped?.items)
      ? wrapped?.items
      : Array.isArray(wrapped?.data)
        ? wrapped?.data
        : [];
  return (list as Record<string, unknown>[])
    .map((item) => {
      const id = item?.id ?? item?.value;
      const name = item?.name ?? item?.title ?? item?.nameAz ?? item?.label;
      if ((typeof id !== "number" && typeof id !== "string") || typeof name !== "string") return null;
      return { id: Number(id), name };
    })
    .filter((item): item is ProductOption => item !== null);
};

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface ProductContextValue {
  loading: boolean;
  /** Şəxsi kabinet → Məhsullarım (pagination) */
  getMyProducts: (page?: number, pageSize?: number) => Promise<PaginatedResult<MyProductListItem>>;
  /** Birja siyahısı (filtr + pagination) */
  getPublicProducts: (filters?: PublicProductFilters) => Promise<PaginatedResult<PublicProductListItem>>;
  /**
   * Xəritənin yanındakı "Satışda" cədvəli: məhsullar üzrə qruplaşdırılmış nəticə
   * (GET Product/region-summary?regionid=). regionId verilməsə — bütün ölkə üzrə.
   */
  getMapList: (regionId?: number | string | null) => Promise<RegionSummary>;
  /** Birja → Ətraflı */
  getProductDetails: (id: string | number) => Promise<ProductDetails>;
  /** Profil → məhsula baxış / redaktədən əvvəl formu doldurmaq */
  getProductById: (id: string | number) => Promise<ProductEditData>;
  /** Kateqoriyalar (GET ProductCategory) */
  getCategories: () => Promise<ProductOption[]>;
  /** Kateqoriyaya aid alt kateqoriyalar (GET ProductSubCategory/by-category/{id}) */
  getSubCategories: (categoryId: string | number) => Promise<ProductOption[]>;
  /** Növlər (GET ProductType?categoryId=&subCategoryId=) */
  getProductTypes: (params: {
    categoryId?: string | number | null;
    subCategoryId?: string | number | null;
  }) => Promise<ProductOption[]>;
  /** Profil → yeni məhsul */
  createProduct: (payload: ProductPayload) => Promise<unknown>;
  /** Profil → məhsulu redaktə et */
  updateProduct: (id: string | number, payload: ProductPayload) => Promise<unknown>;
  /** Profil → məhsulu sil */
  deleteProduct: (id: string | number) => Promise<unknown>;
}

const ProductContext = createContext<ProductContextValue | null>(null);

export const useProduct = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProduct must be used within a ProductProvider");
  }
  return context;
};

export const ProductProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, post, put, del, loading } = useApi();

  const getMyProducts = useCallback(
    (page = 1, pageSize = 10) =>
      get(
        API_ENDPOINTS.PRODUCT.GET_MY_LIST,
        withLanguage({ params: { page, pageSize } })
      ) as Promise<PaginatedResult<MyProductListItem>>,
    [get]
  );

  const getPublicProducts = useCallback(
    (filters: PublicProductFilters = {}) => {
      const { page = 1, pageSize = 10, ...rest } = filters;
      return get(
        API_ENDPOINTS.PRODUCT.GET_PUBLIC_LIST,
        withLanguage({ params: cleanParams({ ...rest, page, pageSize }) })
      ) as Promise<PaginatedResult<PublicProductListItem>>;
    },
    [get]
  );

  const getMapList = useCallback(
    async (regionId?: number | string | null) => {
      const hasRegion = regionId !== undefined && regionId !== null && regionId !== '';
      const response = (await get(
        API_ENDPOINTS.PRODUCT.GET_MAP_LIST,
        withLanguage(hasRegion ? { params: { regionid: regionId } } : {})
      )) as unknown;

      // Cavab { regionId, regionName, items } və ya birbaşa massiv ola bilər
      const wrapped = (response || {}) as { regionId?: unknown; regionName?: unknown; items?: unknown };
      const list = Array.isArray(response) ? response : Array.isArray(wrapped.items) ? wrapped.items : [];
      const num = (value: unknown) => (Number.isFinite(Number(value)) ? Number(value) : 0);

      return {
        regionId: wrapped.regionId != null ? Number(wrapped.regionId) : hasRegion ? Number(regionId) : null,
        regionName: typeof wrapped.regionName === 'string' ? wrapped.regionName : null,
        items: (list as Record<string, unknown>[]).map((item) => ({
          productCategoryId: num(item.productCategoryId),
          categoryName: String(item.categoryName ?? ''),
          productSubCategoryId: num(item.productSubCategoryId),
          productName: String(item.productName ?? ''),
          unitName: String(item.unitName ?? ''),
          totalQuantity: num(item.totalQuantity),
          minPrice: num(item.minPrice),
          maxPrice: num(item.maxPrice),
          sellerCount: num(item.sellerCount),
          productCount: num(item.productCount),
        })),
      };
    },
    [get]
  );

  const getProductDetails = useCallback(
    (id: string | number) =>
      get(API_ENDPOINTS.PRODUCT.GET_DETAILS(String(id)), withLanguage()) as Promise<ProductDetails>,
    [get]
  );

  const getProductById = useCallback(
    (id: string | number) =>
      get(API_ENDPOINTS.PRODUCT.GET_BY_ID(String(id)), withLanguage()) as Promise<ProductEditData>,
    [get]
  );

  // Seçim siyahıları üçün keş: eyni dildə eyni sorğu təkrar atılmır
  const optionsCache = useRef(new Map<string, Promise<ProductOption[]>>());

  const getOptions = useCallback(
    (url: string, params?: Record<string, unknown>) => {
      const language = getLanguage();
      const cleaned = params ? cleanParams(params) : undefined;
      const key = `${language}|${url}|${JSON.stringify(cleaned || {})}`;
      const cached = optionsCache.current.get(key);
      if (cached) return cached;

      const promise = get(url, withLanguage(cleaned ? { params: cleaned } : {}))
        .then(parseOptions)
        .catch((error: unknown) => {
          // Uğursuz sorğu keşdə qalmasın — növbəti dəfə yenidən cəhd edilsin
          optionsCache.current.delete(key);
          throw error;
        });
      optionsCache.current.set(key, promise);
      return promise;
    },
    [get]
  );

  const getCategories = useCallback(
    () => getOptions(API_ENDPOINTS.PRODUCT.PRODUCT_CATEGORY),
    [getOptions]
  );

  const getSubCategories = useCallback(
    (categoryId: string | number) =>
      getOptions(API_ENDPOINTS.PRODUCT.PRODUCT_SUBCATEGORY(String(categoryId))),
    [getOptions]
  );

  const getProductTypes = useCallback(
    (params: { categoryId?: string | number | null; subCategoryId?: string | number | null }) =>
      getOptions(API_ENDPOINTS.PRODUCT.PRODUCT_TYPE, {
        categoryId: params.categoryId,
        subCategoryId: params.subCategoryId,
      }),
    [getOptions]
  );

  const createProduct = useCallback(
    (payload: ProductPayload) => post(API_ENDPOINTS.PRODUCT.CREATE, payload, withLanguage()),
    [post]
  );

  const updateProduct = useCallback(
    (id: string | number, payload: ProductPayload) =>
      put(API_ENDPOINTS.PRODUCT.UPDATE(String(id)), payload, withLanguage()),
    [put]
  );

  const deleteProduct = useCallback(
    (id: string | number) => del(API_ENDPOINTS.PRODUCT.DELETE(String(id)), withLanguage()),
    [del]
  );

  return (
    <ProductContext.Provider
      value={{
        loading,
        getMyProducts,
        getPublicProducts,
        getMapList,
        getProductDetails,
        getProductById,
        getCategories,
        getSubCategories,
        getProductTypes,
        createProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
