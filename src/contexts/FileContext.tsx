import { tr } from '../mockData/i18n';
import React, { createContext, useCallback, useContext } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";

interface FileContextValue {
  loading: boolean;
  uploadImage: (file: File) => Promise<string>;
  deleteImage: (imageUrl: string) => Promise<unknown>;
}

const FileContext = createContext<FileContextValue | null>(null);

export const useFile = () => {
  const context = useContext(FileContext);
  if (!context) {
    throw new Error("useFile must be used within a FileProvider");
  }
  return context;
};

const getUploadedUrl = (response: unknown): string => {
  if (typeof response === "string" && response.length > 0) return response;
  if (response && typeof response === "object") {
    const data = response as Record<string, unknown>;
    for (const value of [data.url, data.imageUrl, data.fileUrl, data.avatarUrl, data.data]) {
      if (typeof value === "string" && value.length > 0) return value;
      if (value && typeof value === "object") {
        const nested = value as Record<string, unknown>;
        const nestedUrl = nested.url ?? nested.imageUrl ?? nested.fileUrl;
        if (typeof nestedUrl === "string" && nestedUrl.length > 0) return nestedUrl;
      }
    }
  }
  throw new Error(tr('Yüklənən faylın URL-i cavabda tapılmadı.'));
};

export const FileProvider = ({ children }: { children: React.ReactNode }) => {
  const { post, del, loading } = useApi();

  const uploadImage = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await post(API_ENDPOINTS.FILE.UPLOAD, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return getUploadedUrl(response);
  }, [post]);

  const deleteImage = useCallback(
    (imageUrl: string) => del(API_ENDPOINTS.FILE.DELETE, { params: { imageUrl } }),
    [del]
  );

  return (
    <FileContext.Provider value={{ loading, uploadImage, deleteImage }}>
      {children}
    </FileContext.Provider>
  );
};
