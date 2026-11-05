import React, { createContext, useCallback, useContext } from "react";
import useApi from "../hooks/useApi";
import { API_ENDPOINTS } from "../utils/constants";

export interface ContactRequestPayload {
  fullName: string;
  email: string;
  message: string;
}

interface ContactContextType {
  loading: boolean;
  sendRequest: (payload: ContactRequestPayload) => Promise<unknown>;
}

const ContactContext = createContext<ContactContextType | null>(null);

export const useContact = () => {
  const context = useContext(ContactContext);
  if (!context) {
    throw new Error("useContact must be used within a ContactProvider");
  }
  return context;
};


export const ContactProvider = ({ children }: { children: React.ReactNode }) => {
  const { post, loading } = useApi();
  const sendRequest = useCallback(
    (payload: ContactRequestPayload) =>
      post(API_ENDPOINTS.CONTACT_REQUEST.SEND_REQUEST, payload),
    [post]
  );

  return (
    <ContactContext.Provider
      value={{
        loading,
        sendRequest,
      }}
    >
      {children}
    </ContactContext.Provider>
  );
};
