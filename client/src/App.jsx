import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { Spinner } from './components/ui.jsx';
import { useApp } from './lib/store.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Account from './pages/Account.jsx';
import BookRepair from './pages/BookRepair.jsx';
import TrackRepair from './pages/TrackRepair.jsx';
import Services from './pages/Services.jsx';
import SellDevice from './pages/SellDevice.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';

const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'));

export function RequireLogin({ children }) {
  const { user, authReady } = useApp();
  const loc = useLocation();
  if (!authReady) return <Spinner />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<RequireLogin><Checkout /></RequireLogin>} />
        <Route path="order/:orderNo" element={<RequireLogin><OrderDetail /></RequireLogin>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="account" element={<RequireLogin><Account /></RequireLogin>} />
        <Route path="services" element={<Services />} />
        <Route path="book-repair" element={<BookRepair />} />
        <Route path="track" element={<TrackRepair />} />
        <Route path="sell" element={<SellDevice />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<Spinner />}>
            <AdminApp />
          </Suspense>
        }
      />
    </Routes>
  );
}
