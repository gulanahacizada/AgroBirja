import axios, { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, STORAGE_KEYS } from "../utils/constants";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Eyni anda gedən eyni GET sorğularını birləşdir (dedupe).
// React StrictMode development rejimində useEffect-ləri iki dəfə işə salır, həm də bir neçə
// komponent eyni siyahını eyni anda istəyə bilər. Eyni URL + parametr + dil + token ilə sorğu
// artıq gedirsə, yenisi göndərilmir — birincinin cavabı paylaşılır. Cavab gəldikdən sonra
// növbəti sorğu yenidən serverə gedir (keş deyil).
const defaultAdapter = axios.getAdapter(axios.defaults.adapter);
const pendingGetRequests = new Map<string, Promise<AxiosResponse>>();

const requestKey = (config: InternalAxiosRequestConfig) => {
  const headers = config.headers || {};
  return JSON.stringify([
    axiosInstance.getUri(config),
    headers["Accept-Language"] ?? "",
    headers.Authorization ?? "",
  ]);
};

axiosInstance.defaults.adapter = (config: InternalAxiosRequestConfig) => {
  if ((config.method || "get").toLowerCase() !== "get") {
    return defaultAdapter(config);
  }

  const key = requestKey(config);
  let request = pendingGetRequests.get(key);
  if (!request) {
    request = defaultAdapter(config).finally(() => {
      pendingGetRequests.delete(key);
    });
    pendingGetRequests.set(key, request);
  }

  // Hər çağırana cavabın ayrıca surəti (axios cavabı sonradan dəyişdirir — paylaşılan obyekt pozulmasın)
  return request.then((response) => ({ ...response, config }));
};

// ✅ REQUEST: token + language avtomatik
axiosInstance.interceptors.request.use((config) => {
  const lang = localStorage.getItem("language") || "az";
  const token = sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)?.replace(/"/g, "");

  // Sorğu öz dilini göndəribsə (məs. xəritə üçün azərbaycanca rayon siyahısı) ona toxunulmur
  if (!config.headers["Accept-Language"]) {
    config.headers["Accept-Language"] = lang;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ✅ RESPONSE: 401 → sessiyanı bitir və login səhifəsinə yönləndir
// Yönləndirmə AuthContext-də react-router ilə edilir (səhifə yenidən yüklənmir).
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = String(error.config?.url || "").split("?")[0].toLowerCase();
      const isLoginRequest = requestUrl.endsWith("/auth/login");
      const hadToken = Boolean(error.config?.headers?.Authorization);

      // Yanlış şifrə ilə login cəhdi sessiyanı bitirmir
      if (!isLoginRequest && hadToken) {
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
        window.dispatchEvent(new Event("auth:unauthorized"));
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
