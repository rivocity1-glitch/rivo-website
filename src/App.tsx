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
const MarketplaceHome = React.lazy(() => import('./marketplace').then(module => ({ default: module.MarketplaceHomePage })));
const Shop = React.lazy(() => import('./marketplace').then(module => ({ default: module.ShopPage })));
const Stores = React.lazy(() => import('./marketplace').then(module => ({ default: module.StoresPage })));
const StoreDetail = React.lazy(() => import('./marketplace').then(module => ({ default: module.StorePage })));
const ProductDetail = React.lazy(() => import('./marketplace').then(module => ({ default: module.ProductPage })));
const Cart = React.lazy(() => import('./marketplace').then(module => ({ default: module.CartPage })));
const Login = React.lazy(() => import('./marketplace').then(module => ({ default: module.LoginPage })));
const Checkout = React.lazy(() => import('./marketplace').then(module => ({ default: module.CheckoutPage })));
const Orders = React.lazy(() => import('./marketplace').then(module => ({ default: module.OrdersPage })));
const OrderDetail = React.lazy(() => import('./marketplace').then(module => ({ default: module.OrderDetailPage })));
const Account = React.lazy(() => import('./marketplace').then(module => ({ default: module.AccountPage })));
const Addresses = React.lazy(() => import('./marketplace').then(module => ({ default: module.AddressesPage })));

const App: React.FC = () => (
  <LanguageProvider>
    <BrowserRouter>
      <ScrollToTop />
      <div className="locale-transition">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<MarketplaceHome />} />
              <Route path="platform" element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="stores" element={<Stores />} />
              <Route path="store/:id" element={<StoreDetail />} />
              <Route path="product/:id" element={<ProductDetail />} />
              <Route path="cart" element={<Cart />} />
              <Route path="login" element={<Login />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="account" element={<Account />} />
              <Route path="account/addresses" element={<Addresses />} />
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
