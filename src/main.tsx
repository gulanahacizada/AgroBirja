import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { AuthProvider } from './contexts/AuthContext';
import { BrowserRouter } from 'react-router-dom';
import { ContactProvider } from './contexts/ContactContext';
import { AgronomProvider } from './contexts/AgronomContext';
import { InformationProvider } from './contexts/InformationContext';
import { AboutProvider } from './contexts/AboutContext';
import { AccountProvider } from './contexts/AccountContext';
import { FileProvider } from './contexts/FileContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { ProductProvider } from './contexts/ProductContext';
import { LookupProvider } from './contexts/LookupContext';
import { OfferProvider } from './contexts/OfferContext';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <ContactProvider>
            <AgronomProvider>
              <InformationProvider>
                <AboutProvider>
                  <AccountProvider>
                    <FileProvider>
                      <LookupProvider>
                        <ProductProvider>
                          <OfferProvider>
                            <CurrencyProvider>
                              <App />
                            </CurrencyProvider>
                          </OfferProvider>
                        </ProductProvider>
                      </LookupProvider>
                    </FileProvider>
                  </AccountProvider>
                </AboutProvider>
              </InformationProvider>
            </AgronomProvider>
          </ContactProvider>
        </AuthProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
}
