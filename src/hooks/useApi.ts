import { useState, useCallback } from "react";
import axios, { AxiosRequestConfig } from "axios";
import axiosInstance from "../api/axiosInstance";
import { tr } from "../mockData/i18n";

export class ApiRequestError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

/** Sorğu 404 (tapılmadı) ilə bitibsə true — siyahılarda bu, "məlumat yoxdur" deməkdir */
export const isNotFound = (error: unknown) =>
  error instanceof ApiRequestError && error.status === 404;

/** Server öz mesajını göndərməyəndə status koduna görə anlaşılan mətn */
const statusMessage = (status?: number) => {
  if (status === undefined) return tr("Serverlə əlaqə qurmaq mümkün olmadı. İnternet bağlantınızı yoxlayın.");
  if (status === 404) return tr("Məlumat tapılmadı.");
  if (status === 403) return tr("Bu əməliyyat üçün icazəniz yoxdur.");
  if (status === 401) return tr("Sessiyanın vaxtı bitib. Yenidən daxil olun.");
  if (status >= 500) return tr("Serverdə xəta baş verdi. Bir az sonra yenidən cəhd edin.");
  return tr("Xəta baş verdi. Yenidən cəhd edin.");
};

/** axios-un texniki mesajları ("Request failed with status code 404", "Network Error") istifadəçiyə göstərilmir */
const isTechnicalMessage = (message: string) =>
  /^Request failed with status code \d+$/i.test(message) ||
  /^(Network Error|timeout of \d+ms exceeded|canceled)$/i.test(message);

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function useApi<T = any>() {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const request = useCallback(
    async (
      method: AxiosRequestConfig["method"],
      endpoint: string,
      data?: any,
      config: AxiosRequestConfig = {}
    ) => {
      setState({ data: null, loading: true, error: null });

      try {
        const response = await axiosInstance({
          url: endpoint,
          method,
          data,
          ...config,
        });

        setState({ data: response.data, loading: false, error: null });
        return response.data;
      } catch (error: unknown) {
        const responseData = axios.isAxiosError(error)
          ? error.response?.data as {
              error?: { details?: string };
              message?: string;
            } | undefined
          : undefined;
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        const serverMessage =
          typeof responseData === "object" && responseData
            ? responseData.error?.details || responseData.message
            : undefined;
        const ownMessage = !axios.isAxiosError(error) && error instanceof Error ? error.message : undefined;
        const message =
          (serverMessage && !isTechnicalMessage(serverMessage) ? serverMessage : undefined) ||
          (ownMessage && !isTechnicalMessage(ownMessage) ? ownMessage : undefined) ||
          statusMessage(status);

        setState({
          data: null,
          loading: false,
          error: message,
        });

        throw new ApiRequestError(message, status);
      }
    },
    []
  );

  const get = useCallback(
    (url: string, config?: AxiosRequestConfig) =>
      request("GET", url, undefined, config),
    [request]
  );
  const post = useCallback(
    (url: string, data?: any, config?: AxiosRequestConfig) =>
      request("POST", url, data, config),
    [request]
  );
  const put = useCallback(
    (url: string, data?: any, config?: AxiosRequestConfig) =>
      request("PUT", url, data, config),
    [request]
  );
  const del = useCallback(
    (url: string, config?: AxiosRequestConfig) =>
      request("DELETE", url, undefined, config),
    [request]
  );

  return {
    ...state,
    get,
    post,
    put,
    patch: (url: string, data?: any, config?: AxiosRequestConfig) =>
      request("PATCH", url, data, config),
    del,
  };
}

export default useApi;
