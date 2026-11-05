import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { LanguageProvider, tr } from './mockData/i18n';
import { Header } from './components/Header';
// import { SubHeader } from './components/SubHeader';
import { Footer } from './components/Footer';

// Pages
import { Home } from './pages/Home';
import { Birja } from './pages/Birja';
import { BirjaTop } from './pages/BirjaTop';
import { ProductDetail } from './pages/ProductDetail';
// Üzvlər və Aqronomlar bölmələri müvəqqəti gizlədilib
// import { Members } from './pages/Members';
// import { Agronoms } from './pages/Agronoms';
// import { AgronomDetail } from './pages/AgronomDetail';
import { News } from './pages/News';
import { NewDetail } from './pages/NewDetail';
import { About } from './pages/About';
import { ContactUs } from './pages/ContactUs';
import { CompanyMain } from './pages/CompanyMain';
import { Dashboard } from './pages/Dashboard';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { useAuth } from './contexts/AuthContext';

// Yalnız daxil olmuş istifadəçilər üçün səhifələr
const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export const App: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isLoggedIn = Boolean(user);

  const handleOpenLogin = () => {
    navigate('/login');
  };

  const handleOpenRegister = () => {
    navigate('/register');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <LanguageProvider>
        <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
          <Header
            isLoggedIn={isLoggedIn}
            onOpenLogin={handleOpenLogin}
            onOpenRegister={handleOpenRegister}
            onLogout={handleLogout}
          />
          {/* Header altındakı valyuta/qiymət zolağı çıxarılıb — valyuta seçimi header-dədir */}

          <main className="flex-1" role="main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/birja" element={<Birja />} />
              <Route path="/birja/top" element={<BirjaTop />} />
              <Route path="/birja/detail/:id" element={<ProductDetail />} />
              <Route path="/birja/details/:id" element={<ProductDetail />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              {/* Üzvlər və Aqronomlar bölmələri müvəqqəti gizlədilib
              <Route path="/members" element={<Members />} />
              <Route path="/agronoms" element={<Agronoms />} />
              <Route path="/agronoms/:id" element={<AgronomDetail />} />
              */}
              <Route path="/news" element={<News />} />
              <Route path="/news/:id" element={<NewDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/contact-us" element={<ContactUs />} />

              {/* Company Info Routes */}
              <Route path="/companyInfo/profile/:id" element={<CompanyMain initialTab="profile" />} />
              <Route path="/companyInfo/products/:id" element={<CompanyMain initialTab="products" />} />
              <Route path="/companyInfo/products/:id/details/:productId" element={<CompanyMain initialTab="products" />} />
              <Route path="/company/:id" element={<CompanyMain />} />

              {/* User Profile / Dashboard Routes */}
              <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route path="/dashboard/*" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route
                path="/login"
                element={<LoginPage />}
              />
              <Route
                path="/register"
                element={<RegisterPage />}
              />
              <Route
                path="/forgot-password"
                element={<LoginPage initialMode="forgot" />}
              />
              <Route
                path="/mail-confirmation"
                element={
                  <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                    <p className="text-lg font-bold text-brand">{tr('Gözləyin, təsdiq olunur...')}</p>
                  </div>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </main>

          <Footer />

        </div>
    </LanguageProvider>
  );
};

export default App;
