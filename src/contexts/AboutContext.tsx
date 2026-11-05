import { tr } from '../mockData/i18n';
import React, { createContext, useCallback, useContext } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";

export interface AboutItem {
  id: number;
  imageUrl: string | null;
  name: string;
}

interface AboutContextValue {
  loading: boolean;
  getAboutItems: () => Promise<AboutItem[]>;
}

const AboutContext = createContext<AboutContextValue | null>(null);

export const useAbout = () => {
  const context = useContext(AboutContext);
  if (!context) {
    throw new Error("useAbout must be used within an AboutProvider");
  }
  return context;
};

export const AboutProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, loading } = useApi();

  const getAboutItems = useCallback(async () => {
    const result = await get(API_ENDPOINTS.ABOUT.GET_ALL);
    if (Array.isArray(result)) {
      return result as AboutItem[];
    }
    if (result && typeof result === "object") {
      const payload = result as { items?: unknown };
      if (Array.isArray(payload.items)) return payload.items as AboutItem[];
      if ("id" in result && "name" in result) return [result as AboutItem];
    }
    throw new Error(tr('Haqqımızda məlumatlarının formatı düzgün deyil.'));
  }, [get]);
  return (
    <AboutContext.Provider value={{ loading, getAboutItems }}>
      {children}
    </AboutContext.Provider>
  );
};
