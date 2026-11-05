// API ünvanı .env faylından (VITE_API_URL) oxunur, yoxdursa prod server istifadə olunur
export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL || "https://api.agrobirja.az/api/";

const URL = API_BASE_URL;


export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${URL}Auth/login`,
    REGISTER: `${URL}Auth/register`,
    VERIFY_EMAIL: `${URL}Auth/verify-email`,
    FORGOT_PASSWORD: `${URL}Auth/forgot-password`,
    RESET_PASSWORD: `${URL}Auth/reset-password`,
    VERIFY_RESET_TOKEN: `${URL}Auth/verify-reset-code`,
  },
  ACCOUNT: {
    GET_PROFILE: `${URL}Account/me`,
    UPDATE_PROFILE: `${URL}Account/me`,
  },
  LOOKUPS: {
    QUALITY_LIST: `${URL}Quality`,
    PACKAGING_LIST: `${URL}Packaging`,
    MEASURE_LIST: `${URL}UnitOfMeasure`,
    CALIBER_LIST: `${URL}Caliber`,
    REGIONS_LIST: `${URL}EconomicRegion`,
    GET_INFO_REGION: (id: string) => `${URL}EconomicRegion/${id}`,
  },
  FILE: {
    UPLOAD: `${URL}Files/upload`,
    DELETE: `${URL}Files`,
  },
  PRODUCT: {
    GET_MY_LIST: `${URL}Product/my`,
    GET_PUBLIC_LIST: `${URL}Product`,
    GET_MAP_LIST: `${URL}Product/region-summary`,
    GET_DETAILS: (id: string) => `${URL}Product/${id}`,
    GET_BY_ID: (id: string) => `${URL}Product/${id}/edit`,
    CREATE: `${URL}Product`,
    UPDATE: (id: string) => `${URL}Product/${id}`,
    DELETE: (id: string) => `${URL}Product/${id}`,

    PRODUCT_CATEGORY: `${URL}ProductCategory`,
    PRODUCT_SUBCATEGORY: (id: string) => `${URL}ProductSubCategory/by-category/${id}`,
    PRODUCT_TYPE: `${URL}ProductType`,
  },
  OFFER:{
    GET_MY_OFFER: `${URL}Offer/my`,
    GET_BY_ID: (id: string) => `${URL}Offer/${id}`,
    // Payload-da productId göndərilir: POST Offer
    CREATE_OFFER: `${URL}Offer`,
    REJECT_OFFER: (id: string) => `${URL}Offer/${id}/reject`,
    ACCEPT_OFFER: (id: string) => `${URL}Offer/${id}/accept`,
    REPLY_OFFER: (id: string) => `${URL}Offer/${id}/reply`,
  },
  USER: {
    GET_ALL: `${URL}Auth/pending-approvals`,
    REJECT_USER: (id: string) => `${URL}Auth/${id}/reject`,
    APPROVE_USER: (id: string) => `${URL}Auth/${id}/approve`,
  },
  CONTACT_REQUEST: {
    SEND_REQUEST: `${URL}ContactRequest`,
  },
  AGRONOM: {
    GET_ALL: `${URL}Agronom`,
    GET_BY_ID: (id: string) => `${URL}Agronom/${id}`,
  },
  INFORMATION: {
    GET_ALL: `${URL}Information`,
    GET_BY_ID: (id: string) => `${URL}Information/${id}`,
  },
  ABOUT: {
    GET_ALL: `${URL}About`,
  }
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  USER_ROLE: 'userRole',
  LANGUAGE: 'language'
};