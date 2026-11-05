import React, { createContext, useCallback, useContext } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";
import type { PaginatedResult } from "./AgronomContext";

export interface Information {
  id: number;
  imageUrl: string | null;
  viewCount: number;
  createdAt: string;
  title: string;
  text: string;
}

interface InformationContextValue {
  loading: boolean;
  getInformation: (page: number, pageSize: number) => Promise<PaginatedResult<Information>>;
  getInformationById: (id: string) => Promise<Information>;
}

const InformationContext = createContext<InformationContextValue | null>(null);

export const useInformation = () => {
  const context = useContext(InformationContext);
  if (!context) {
    throw new Error("useInformation must be used within an InformationProvider");
  }
  return context;
};

export const InformationProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, loading } = useApi();

  const getInformation = useCallback(
    (page: number, pageSize: number) =>
      get(API_ENDPOINTS.INFORMATION.GET_ALL, { params: { page, pageSize } }) as Promise<PaginatedResult<Information>>,
    [get]
  );
  const getInformationById = useCallback(
    (id: string) => get(API_ENDPOINTS.INFORMATION.GET_BY_ID(id)) as Promise<Information>,
    [get]
  );

  return (
    <InformationContext.Provider value={{ loading, getInformation, getInformationById }}>
      {children}
    </InformationContext.Provider>
  );
};
