import React, { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import PageLoader from './components/PageLoader';
import ScrollToTop from './components/ScrollToTop';
import NotFound from './pages/NotFound';
import { LanguageProvider } from './i18n/LanguageContext';

const Home = React.lazy(() => import('./pages/Home'));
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
const Marketplace = React.lazy(() => import('./marketplace'));

const App: React.FC = () => (
  <LanguageProvider>
    <BrowserRouter>
      <ScrollToTop />
      <div className="locale-transition">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Marketplace.MarketplaceHomePage />} />
              <Route path="platform" element={<Home />} />
              <Route path="shop" element={<Marketplace.ShopPage />} />
              <Route path="stores" element={<Marketplace.StoresPage />} />
              <Route path="store/:id" element={<Marketplace.StorePage />} />
              <Route path="product/:id" element={<Marketplace.ProductPage />} />
              <Route path="cart" element={<Marketplace.CartPage />} />
              <Route path="login" element={<Marketplace.LoginPage />} />
              <Route path="checkout" element={<Marketplace.CheckoutPage />} />
              <Route path="orders" element={<Marketplace.OrdersPage />} />
              <Route path="orders/:id" element={<Marketplace.OrderDetailPage />} />
              <Route path="account" element={<Marketplace.AccountPage />} />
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
      </div>
    </BrowserRouter>
  </LanguageProvider>
);

export default App;
