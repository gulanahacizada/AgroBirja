import React, { createContext, useCallback, useContext, useState } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";

/** Profil məlumatları — GET Account/me cavabı */
export interface AccountProfile {
  id: number | null;
  displayName: string | null;
  fullname: string | null;
  email: string | null;
  phone: string | null;
  legalEntity: boolean;
  tin: string | null;
  companyName: string | null;
  about: string | null;
  address: string | null;
  website: string | null;
  avatarUrl: string | null;
}

/** Profili yeniləmə — PUT Account/me payload-u */
export interface UpdateAccountProfilePayload {
  fullname: string | null;
  phone: string | null;
  tin: string | null;
  companyName: string | null;
  about: string | null;
  address: string | null;
  website: string | null;
  avatarUrl: string | null;
}

export const EMPTY_ACCOUNT_PROFILE: AccountProfile = {
  id: null,
  displayName: null,
  fullname: null,
  email: null,
  phone: null,
  legalEntity: false,
  tin: null,
  companyName: null,
  about: null,
  address: null,
  website: null,
  avatarUrl: null,
};

const text = (value: unknown) => (typeof value === "string" ? value : value == null ? null : String(value));

/** API cavabını AccountProfile-a çevirir (çatışmayan sahələr null olur) */
export const toAccountProfile = (input: unknown, fallback: AccountProfile = EMPTY_ACCOUNT_PROFILE): AccountProfile => {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const has = (key: string) => Object.prototype.hasOwnProperty.call(raw, key);
  const pickText = (key: keyof AccountProfile) => (has(key) ? text(raw[key]) : (fallback[key] as string | null));

  return {
    id: has("id") && raw.id != null ? Number(raw.id) : fallback.id,
    displayName: pickText("displayName"),
    fullname: pickText("fullname"),
    email: pickText("email"),
    phone: pickText("phone"),
    legalEntity: has("legalEntity") ? Boolean(raw.legalEntity) : fallback.legalEntity,
    tin: pickText("tin"),
    companyName: pickText("companyName"),
    about: pickText("about"),
    address: pickText("address"),
    website: pickText("website"),
    avatarUrl: pickText("avatarUrl"),
  };
};

/** Boş sətirləri null kimi göndər */
const nullable = (value: string | null | undefined) => {
  const trimmed = (value ?? "").trim();
  return trimmed ? trimmed : null;
};

/** Profildən PUT Account/me payload-unu qurur (yalnız backend-in gözlədiyi sahələr) */
export const toUpdatePayload = (
  profile: AccountProfile,
  changes: Partial<UpdateAccountProfilePayload> = {}
): UpdateAccountProfilePayload => ({
  fullname: nullable(profile.fullname),
  phone: nullable(profile.phone),
  tin: nullable(profile.tin),
  companyName: nullable(profile.companyName),
  about: nullable(profile.about),
  address: nullable(profile.address),
  website: nullable(profile.website),
  avatarUrl: profile.avatarUrl || null,
  ...changes,
});

interface AccountContextValue {
  profile: AccountProfile | null;
  loading: boolean;
  error: string | null;
  /** GET Account/me */
  getProfile: () => Promise<AccountProfile>;
  /** PUT Account/me */
  updateProfile: (payload: UpdateAccountProfilePayload) => Promise<AccountProfile>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export const useAccount = () => {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccount must be used within an AccountProvider");
  }
  return context;
};

export const AccountProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, put, loading, error } = useApi();
  const [profile, setProfile] = useState<AccountProfile | null>(null);

  const getProfile = useCallback(async () => {
    const result = toAccountProfile(await get(API_ENDPOINTS.ACCOUNT.GET_PROFILE));
    setProfile(result);
    return result;
  }, [get]);

  const updateProfile = useCallback(
    async (payload: UpdateAccountProfilePayload) => {
      const response = await put(API_ENDPOINTS.ACCOUNT.UPDATE_PROFILE, payload);
      // Cavab profil qaytarırsa ondan, qaytarmırsa göndərilən məlumatdan istifadə et
      const base: AccountProfile = { ...(profile ?? EMPTY_ACCOUNT_PROFILE), ...payload };
      const updated = toAccountProfile(response, base);
      setProfile(updated);
      return updated;
    },
    [put, profile]
  );

  return (
    <AccountContext.Provider value={{ profile, loading, error, getProfile, updateProfile }}>
      {children}
    </AccountContext.Provider>
  );
};
