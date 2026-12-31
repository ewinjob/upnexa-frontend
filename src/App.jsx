import { Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import PublicLayout from './components/layout/PublicLayout.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';

import Home from './pages/public/Home.jsx';
import Shop from './pages/public/Shop.jsx';
import ProductDetails from './pages/public/ProductDetails.jsx';
import Cart from './pages/public/Cart.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import NotFound from './pages/public/NotFound.jsx';

import Checkout from './pages/customer/Checkout.jsx';
import OrderConfirmation from './pages/customer/OrderConfirmation.jsx';
import AccountDashboard from './pages/customer/AccountDashboard.jsx';
import AccountOrders from './pages/customer/AccountOrders.jsx';

import SellerDashboard from './pages/seller/SellerDashboard.jsx';
import SellerProducts from './pages/seller/SellerProducts.jsx';
import SellerProductNew from './pages/seller/SellerProductNew.jsx';
import SellerProductEdit from './pages/seller/SellerProductEdit.jsx';
import SellerOrders from './pages/seller/SellerOrders.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminSellers from './pages/admin/AdminSellers.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="product/:slug" element={<ProductDetails />} />
              <Route path="cart" element={<Cart />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route element={<ProtectedRoute roles={['customer']} />}>
                <Route path="checkout" element={<Checkout />} />
                <Route path="order-confirmation/:orderNumber" element={<OrderConfirmation />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<ProtectedRoute roles={['customer']} />}>
              <Route path="account" element={<DashboardLayout />}>
                <Route index element={<AccountDashboard />} />
                <Route path="orders" element={<AccountOrders />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute roles={['seller']} />}>
              <Route path="seller" element={<DashboardLayout />}>
                <Route index element={<SellerDashboard />} />
                <Route path="products" element={<SellerProducts />} />
                <Route path="products/new" element={<SellerProductNew />} />
                <Route path="products/:id/edit" element={<SellerProductEdit />} />
                <Route path="orders" element={<SellerOrders />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="admin" element={<DashboardLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="sellers" element={<AdminSellers />} />
                <Route path="orders" element={<AdminOrders />} />
              </Route>
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
