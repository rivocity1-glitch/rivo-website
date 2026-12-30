import React, { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import MainLayout from './layouts/MainLayout';
import PageLoader from './components/PageLoader';
import ScrollToTop from './components/ScrollToTop';
import { ProtectedRoute } from './components/ProtectedRoute';
import NotFound from './pages/NotFound';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './context/AuthContext';

const Home = React.lazy(() => import('./pages/Home'));
const Explore = React.lazy(() => import('./pages/Explore'));
const Login = React.lazy(() => import('./pages/Login'));
const Signup = React.lazy(() => import('./pages/Signup'));
const ForgotPassword = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('./pages/ResetPassword'));
const Account = React.lazy(() => import('./pages/Account'));
const Orders = React.lazy(() => import('./pages/Orders'));
const About = React.lazy(() => import('./pages/About'));
const Vendors = React.lazy(() => import('./pages/Vendors'));
const Cities = React.lazy(() => import('./pages/Cities'));
const Pricing = React.lazy(() => import('./pages/Pricing'));
const HelpCenter = React.lazy(() => import('./pages/Help'));
const Contact = React.lazy(() => import('./pages/Contact'));
const Terms = React.lazy(() => import('./pages/Terms'));
const Privacy = React.lazy(() => import('./pages/Privacy'));
const Refund = React.lazy(() => import('./pages/Refund'));
const DeleteAccount = React.lazy(() => import('./pages/DeleteAccount'));
const Customers = React.lazy(() => import('./pages/Customers'));
const Riders = React.lazy(() => import('./pages/Riders'));
const RealEstate = React.lazy(() => import('./pages/RealEstate'));
const Fashion = React.lazy(() => import('./pages/Fashion'));
const VendorVerification = React.lazy(() => import('./pages/VendorVerification'));

// Complete web marketplace routes (kept alongside the introductory RivoCity homepage)
const MarketplaceComingSoon = React.lazy(() => import('./pages/MarketplaceComingSoon'));

const App: React.FC = () => (
  <MotionConfig reducedMotion="user">
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<MainLayout />}>
                {/* Introductory RivoCity platform experience stays on "/" */}
                <Route index element={<Home />} />
                <Route path="platform" element={<Home />} />
                <Route path="explore" element={<Explore />} />

                {/* Marketplace routes remain reserved while the public launch is prepared. */}
                <Route path="marketplace" element={<MarketplaceComingSoon />} />
                <Route path="shop" element={<MarketplaceComingSoon />} />
                <Route path="stores" element={<MarketplaceComingSoon />} />
                <Route path="store/:id" element={<MarketplaceComingSoon />} />
                <Route path="product/:id" element={<MarketplaceComingSoon />} />
                <Route path="cart" element={<MarketplaceComingSoon />} />
                <Route path="checkout" element={<MarketplaceComingSoon />} />
                <Route path="orders" element={<MarketplaceComingSoon />} />
                <Route path="orders/:id" element={<MarketplaceComingSoon />} />
                <Route path="account/addresses" element={<MarketplaceComingSoon />} />

                {/* Shared customer authentication & password recovery */}
                <Route path="login" element={<Login />} />
                <Route path="signup" element={<Signup />} />
                <Route path="forgot-password" element={<ForgotPassword />} />
                <Route path="reset-password" element={<ResetPassword />} />

                {/* Protected customer account */}
                <Route
                  path="account"
                  element={
                    <ProtectedRoute>
                      <Account />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="account/orders"
                  element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="account/addresses"
                  element={
                    <ProtectedRoute>
                      <Addresses />
                    </ProtectedRoute>
                  }
                />

                {/* Platform & informational pages */}
                <Route path="vendor/verification" element={<VendorVerification />} />
                <Route path="customers" element={<Customers />} />
                <Route path="riders" element={<Riders />} />
                <Route path="real-estate" element={<RealEstate />} />
                <Route path="fashion" element={<Fashion />} />
                <Route path="about" element={<About />} />
                <Route path="vendors" element={<Vendors />} />
                <Route path="cities" element={<Cities />} />
                <Route path="pricing" element={<Pricing />} />
                <Route path="help" element={<HelpCenter />} />
                <Route path="contact" element={<Contact />} />
                <Route path="legal/terms" element={<Terms />} />
                <Route path="legal/privacy" element={<Privacy />} />
                <Route path="legal/refund-policy" element={<Refund />} />
                <Route path="delete-account" element={<DeleteAccount />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  </MotionConfig>
);

export default App;
