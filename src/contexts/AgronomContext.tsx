import React, { createContext, useCallback, useContext } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";

export interface Agronom {
  id: number;
  coverImageUrl: string | null;
  videoUrl?: string | null;
  date: string;
  title: string;
  text: string;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

interface AgronomContextValue {
  loading: boolean;
  getAgronoms: (page: number, pageSize: number) => Promise<PaginatedResult<Agronom>>;
  getAgronomById: (id: string) => Promise<Agronom>;
}

const AgronomContext = createContext<AgronomContextValue | null>(null);

export const useAgronom = () => {
  const context = useContext(AgronomContext);
  if (!context) {
    throw new Error("useAgronom must be used within an AgronomProvider");
  }
  return context;
};

export const AgronomProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, loading } = useApi();

  const getAgronoms = useCallback(
    (page: number, pageSize: number) =>
      get(API_ENDPOINTS.AGRONOM.GET_ALL, { params: { page, pageSize } }) as Promise<PaginatedResult<Agronom>>,
    [get]
  );
  const getAgronomById = useCallback(
    (id: string) => get(API_ENDPOINTS.AGRONOM.GET_BY_ID(id)) as Promise<Agronom>,
    [get]
  );

  return (
    <AgronomContext.Provider value={{ loading, getAgronoms, getAgronomById }}>
      {children}
    </AgronomContext.Provider>
  );
};
