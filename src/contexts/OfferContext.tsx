import React, { createContext, useCallback, useContext } from "react";
import type { AxiosRequestConfig } from "axios";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS, STORAGE_KEYS } from "../utils/constants";
import type { PaginatedResult } from "./AgronomContext";

/* ------------------------------------------------------------------ */
/*  Tiplər                                                             */
/* ------------------------------------------------------------------ */

/** incoming — mənə gələn təkliflər (mən satıcıyam), outgoing — mənim göndərdiklərim (mən alıcıyam) */
export type OfferDirection = "incoming" | "outgoing";

/** UI üçün vahid status */
export type OfferStatusKey = "pending" | "countered" | "accepted" | "rejected" | "unknown";

/** Təklif yaratma (Birja → məhsulun ətraflı səhifəsi) — POST Offer */
export interface CreateOfferPayload {
  productId: number;
  quantity: number;
  unitPrice: number;
  note: string;
}

/** Təklifə cavab (əks təklif) — POST Offer/{id}/reply */
export interface ReplyOfferPayload {
  quantity: number;
  unitPrice: number;
  note: string;
}

export interface MyOffersParams {
  direction: OfferDirection;
  /** Boşdursa bütün statuslar */
  status?: string;
  page?: number;
  pageSize?: number;
}

/** Təklif tarixçəsindəki bir mesaj (ilk təklif və ya cavab) */
export interface OfferMessage {
  id: string | number;
  senderName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  note: string;
  createdAt: string | null;
  isMine: boolean | null;
}

/** Təklif (siyahı və detallar üçün normallaşdırılmış) */
export interface Offer {
  id: number;
  productId: number | null;
  productName: string;
  categoryName: string;
  typeName: string;
  unitName: string;
  productPrice: number | null;
  buyerName: string;
  sellerName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  note: string;
  status: OfferStatusKey;
  /** Backend-in öz status mətni (varsa) */
  statusText: string;
  createdAt: string | null;
  updatedAt: string | null;
  /** Backend bildirirsə: hazırkı istifadəçi qəbul / rədd / cavab edə bilərmi */
  canRespond: boolean | null;
  messages: OfferMessage[];
  /** API-nin xam cavabı (lazım olsa) */
  raw: Record<string, unknown>;
}

/* ------------------------------------------------------------------ */
/*  Normallaşdırma                                                     */
/*  (Backend sahə adları dəqiqləşənə qədər ehtimal olunan adlar yoxlanılır) */
/* ------------------------------------------------------------------ */

type Raw = Record<string, unknown>;

const pick = (obj: Raw | undefined | null, ...keys: string[]): unknown => {
  if (!obj) return undefined;
  for (const key of keys) {
    const value = key.includes(".")
      ? key.split(".").reduce<unknown>((acc, part) => (acc as Raw | undefined)?.[part], obj)
      : obj[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
};

const str = (value: unknown) => (value === undefined || value === null ? "" : String(value));
const num = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};
const bool = (value: unknown) => (typeof value === "boolean" ? value : null);

/** Status: rəqəm (enum) və ya mətn ola bilər */
export const toStatusKey = (value: unknown): OfferStatusKey => {
  if (value === undefined || value === null || value === "") return "unknown";
  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    // Ehtimal olunan enum sırası: 0 Pending, 1 Accepted, 2 Rejected, 3 Countered
    return (["pending", "accepted", "rejected", "countered"][Number(value)] as OfferStatusKey) || "unknown";
  }
  const text = String(value).toLowerCase();
  if (/pend|wait|new|gözl/.test(text)) return "pending";
  if (/counter|repl|negot|cavab|əks/.test(text)) return "countered";
  if (/accept|agree|approv|complet|razı|qəbul/.test(text)) return "accepted";
  if (/reject|declin|cancel|rədd|imtina/.test(text)) return "rejected";
  return "unknown";
};

const toMessage = (raw: Raw, index: number): OfferMessage => {
  const quantity = num(pick(raw, "quantity", "size", "amount"));
  const unitPrice = num(pick(raw, "unitPrice", "price", "pricePerUnit"));
  return {
    id: str(pick(raw, "id")) || index,
    senderName: str(pick(raw, "senderName", "fromUserName", "userName", "createdByName", "sender.fullname", "sender.name")),
    quantity,
    unitPrice,
    totalPrice: num(pick(raw, "totalPrice", "total")) || quantity * unitPrice,
    note: str(pick(raw, "note", "message", "body", "comment")),
    createdAt: str(pick(raw, "createdAt", "date", "created_at")) || null,
    isMine: bool(pick(raw, "isMine", "isOwn", "mine")),
  };
};

export const toOffer = (input: unknown): Offer => {
  const raw = (input || {}) as Raw;
  const product = (pick(raw, "product") as Raw | undefined) || undefined;
  const quantity = num(pick(raw, "quantity", "size", "amount"));
  const unitPrice = num(pick(raw, "unitPrice", "price"));
  const statusValue = pick(raw, "status", "statusId", "state");
  const messagesRaw = pick(raw, "messages", "history", "replies", "items", "counterOffers");

  const offer: Offer = {
    id: num(pick(raw, "id", "offerId")),
    productId: (pick(raw, "productId", "product.id") as number | undefined) ?? null,
    productName: str(pick(raw, "productName", "productSubCategoryName", "subCategoryName") ?? pick(product, "productName", "name")),
    categoryName: str(pick(raw, "categoryName", "productCategoryName") ?? pick(product, "categoryName")),
    typeName: str(pick(raw, "typeName", "productTypeName") ?? pick(product, "typeName")),
    unitName: str(pick(raw, "unitName", "unitOfMeasureName") ?? pick(product, "unitName")),
    productPrice: (pick(raw, "productPrice", "pricePerUnit") ?? pick(product, "pricePerUnit")) as number | null ?? null,
    buyerName: str(pick(raw, "buyerName", "buyerFullname", "senderName", "fromUserName", "buyer.fullname", "buyer.name")),
    sellerName: str(pick(raw, "sellerName", "sellerFullname", "receiverName", "toUserName", "seller.fullname", "seller.name") ?? pick(product, "sellerName")),
    quantity,
    unitPrice,
    totalPrice: num(pick(raw, "totalPrice", "total")) || quantity * unitPrice,
    note: str(pick(raw, "note", "message", "comment")),
    status: toStatusKey(statusValue),
    statusText: typeof statusValue === "string" && !/^\d+$/.test(statusValue) ? statusValue : str(pick(raw, "statusName", "statusText")),
    createdAt: str(pick(raw, "createdAt", "date")) || null,
    updatedAt: str(pick(raw, "updatedAt", "lastUpdatedAt")) || null,
    canRespond: bool(pick(raw, "canRespond", "canReply", "canAccept", "isMyTurn")),
    messages: Array.isArray(messagesRaw) ? (messagesRaw as Raw[]).map(toMessage) : [],
    raw,
  };

  // Tarixçə gəlməyibsə, ilk təklifi tarixçə kimi göstər
  if (offer.messages.length === 0 && (offer.quantity || offer.unitPrice)) {
    offer.messages = [
      {
        id: "initial",
        senderName: offer.buyerName,
        quantity: offer.quantity,
        unitPrice: offer.unitPrice,
        totalPrice: offer.totalPrice,
        note: offer.note,
        createdAt: offer.createdAt,
        isMine: null,
      },
    ];
  }
  return offer;
};

/* ------------------------------------------------------------------ */
/*  Köməkçilər                                                         */
/* ------------------------------------------------------------------ */

const getLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || "az";
  } catch {
    return "az";
  }
};

const withLanguage = (config: AxiosRequestConfig = {}): AxiosRequestConfig => ({
  ...config,
  headers: { ...(config.headers || {}), "Accept-Language": getLanguage() },
});

/* ------------------------------------------------------------------ */
/*  Context                                                            */
/* ------------------------------------------------------------------ */

interface OfferContextValue {
  loading: boolean;
  /** Profil → Təkliflər (GET Offer/my?direction=&status=&page=&pageSize=) */
  getMyOffers: (params: MyOffersParams) => Promise<PaginatedResult<Offer>>;
  /** Təklifin detalları (GET Offer/{id}) */
  getOfferById: (id: string | number) => Promise<Offer>;
  /** Məhsula təklif göndər (POST Offer) */
  createOffer: (payload: CreateOfferPayload) => Promise<unknown>;
  /** Gələn təklifi qəbul et (POST Offer/{id}/accept) */
  acceptOffer: (id: string | number) => Promise<unknown>;
  /** Gələn təklifi rədd et (POST Offer/{id}/reject) */
  rejectOffer: (id: string | number) => Promise<unknown>;
  /** Təklifə cavab / əks təklif (POST Offer/{id}/reply) */
  replyOffer: (id: string | number, payload: ReplyOfferPayload) => Promise<unknown>;
}

const OfferContext = createContext<OfferContextValue | null>(null);

export const useOffer = () => {
  const context = useContext(OfferContext);
  if (!context) {
    throw new Error("useOffer must be used within an OfferProvider");
  }
  return context;
};

export const OfferProvider = ({ children }: { children: React.ReactNode }) => {
  const { get, post, loading } = useApi();

  const getMyOffers = useCallback(
    async ({ direction, status = "", page = 1, pageSize = 10 }: MyOffersParams) => {
      const result = (await get(
        API_ENDPOINTS.OFFER.GET_MY_OFFER,
        withLanguage({ params: { direction, status: status || undefined, page, pageSize } })
      )) as PaginatedResult<unknown> | null;
      return {
        items: (result?.items || []).map(toOffer),
        page: result?.page ?? page,
        pageSize: result?.pageSize ?? pageSize,
        totalCount: result?.totalCount ?? 0,
        totalPages: result?.totalPages ?? 0,
      };
    },
    [get]
  );

  const getOfferById = useCallback(
    async (id: string | number) => toOffer(await get(API_ENDPOINTS.OFFER.GET_BY_ID(String(id)), withLanguage())),
    [get]
  );

  const createOffer = useCallback(
    (payload: CreateOfferPayload) => post(API_ENDPOINTS.OFFER.CREATE_OFFER, payload, withLanguage()),
    [post]
  );

  const acceptOffer = useCallback(
    (id: string | number) => post(API_ENDPOINTS.OFFER.ACCEPT_OFFER(String(id)), undefined, withLanguage()),
    [post]
  );

  const rejectOffer = useCallback(
    (id: string | number) => post(API_ENDPOINTS.OFFER.REJECT_OFFER(String(id)), undefined, withLanguage()),
    [post]
  );

  const replyOffer = useCallback(
    (id: string | number, payload: ReplyOfferPayload) =>
      post(API_ENDPOINTS.OFFER.REPLY_OFFER(String(id)), payload, withLanguage()),
    [post]
  );

  return (
    <OfferContext.Provider
      value={{ loading, getMyOffers, getOfferById, createOffer, acceptOffer, rejectOffer, replyOffer }}
    >
      {children}
    </OfferContext.Provider>
  );
};
