import { tr } from '../mockData/i18n';
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS, STORAGE_KEYS } from "../utils/constants";

export interface RegisterPayload {
  legalEntity: boolean;
  fullname: string;
  email: string;
  phone: string;
  tin: string;
  companyName: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface ResetPasswordPayload extends VerifyEmailPayload {
  newPassword: string;
  confirmNewPassword: string;
}

type ApiResponse = Record<string, unknown>;

interface AuthContextType {
  loading: boolean;
  user: ApiResponse | null;
  register: (payload: RegisterPayload) => Promise<ApiResponse>;
  login: (payload: LoginPayload) => Promise<ApiResponse>;
  verifyEmail: (payload: VerifyEmailPayload) => Promise<ApiResponse>;
  forgotPassword: (email: string) => Promise<ApiResponse>;
  verifyResetCode: (payload: VerifyEmailPayload) => Promise<ApiResponse>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<ApiResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { post, loading } = useApi<ApiResponse>();
  const navigate = useNavigate();
  const location = useLocation();
  // İstifadəçi məlumatı token ilə eyni yerdə (sessionStorage) saxlanılır ki,
  // token silinəndə "daxil olmuş" görünən, amma tokeni olmayan vəziyyət yaranmasın.
  const [user, setUser] = useState<ApiResponse | null>(() => {
    localStorage.removeItem(STORAGE_KEYS.USER_DATA); // köhnə versiyadan qalan məlumat
    const storedUser = sessionStorage.getItem(STORAGE_KEYS.USER_DATA);
    if (!storedUser || !sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
      sessionStorage.removeItem(STORAGE_KEYS.USER_DATA);
      return null;
    }
    try {
      return JSON.parse(storedUser) as ApiResponse;
    } catch {
      sessionStorage.removeItem(STORAGE_KEYS.USER_DATA);
      return null;
    }
  });

  const register = useCallback(
    (payload: RegisterPayload) => post(API_ENDPOINTS.AUTH.REGISTER, payload),
    [post]
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await post(API_ENDPOINTS.AUTH.LOGIN, payload);
      const responseData = response as ApiResponse;
      const nestedData = responseData.data as ApiResponse | undefined;
      const token =
        responseData.token ??
        responseData.accessToken ??
        nestedData?.token ??
        nestedData?.accessToken;
      const authenticatedUser =
        (responseData.user as ApiResponse | undefined) ??
        (nestedData?.user as ApiResponse | undefined) ??
        responseData;

      if (typeof token !== "string" || !token) {
        throw new Error(tr('Giriş cavabında token tapılmadı.'));
      }
      sessionStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      sessionStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(authenticatedUser));
      setUser(authenticatedUser);
      return response;
    },
    [post]
  );

  const verifyEmail = useCallback(
    (payload: VerifyEmailPayload) => post(API_ENDPOINTS.AUTH.VERIFY_EMAIL, payload),
    [post]
  );

  const forgotPassword = useCallback(
    (email: string) => post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email }),
    [post]
  );

  const verifyResetCode = useCallback(
    (payload: VerifyEmailPayload) => post(API_ENDPOINTS.AUTH.VERIFY_RESET_TOKEN, payload),
    [post]
  );

  const resetPassword = useCallback(
    (payload: ResetPasswordPayload) => post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload),
    [post]
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.USER_DATA);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
    setUser(null);
  }, []);


  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
      if (location.pathname !== "/login") {
        navigate("/login", { replace: true, state: { from: location.pathname } });
      }
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [logout, navigate, location.pathname]);

  return (
    <AuthContext.Provider
      value={{
        loading,
        user,
        register,
        login,
        verifyEmail,
        forgotPassword,
        verifyResetCode,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
