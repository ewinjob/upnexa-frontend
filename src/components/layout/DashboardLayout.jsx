import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageSearch,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Store,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { roleLabel, useAuth } from '../../context/AuthContext.jsx';
import { initials } from '../../utils/format.js';

const NAV = {
  customer: [
    { to: '/account', label: 'Overview', Icon: LayoutDashboard, exact: true },
    { to: '/account/orders', label: 'My orders', Icon: Package },
    { to: '/cart', label: 'My cart', Icon: ShoppingBag },
    { to: '/shop', label: 'Browse shop', Icon: Store },
  ],
  seller: [
    { to: '/seller', label: 'Overview', Icon: LayoutDashboard, exact: true },
    {
      to: '/seller/products',
      label: 'My products',
      Icon: Package,
      isActive: (pathname) =>
        pathname.startsWith('/seller/products') && pathname !== '/seller/products/new',
    },
    {
      to: '/seller/products/new',
      label: 'Add a product',
      Icon: PlusCircle,
      isActive: (pathname) => pathname === '/seller/products/new',
    },
    { to: '/seller/orders', label: 'Sales', Icon: ReceiptText },
  ],
  admin: [
    { to: '/admin', label: 'Overview', Icon: LayoutDashboard, exact: true },
    { to: '/admin/products', label: 'Product approvals', Icon: ClipboardCheck },
    { to: '/admin/sellers', label: 'Sellers', Icon: Store },
    { to: '/admin/orders', label: 'Orders', Icon: PackageSearch },
  ],
};

function isActive(item, pathname) {
  if (item.isActive) return item.isActive(pathname);
  if (item.exact) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const role = user?.role || 'customer';
  const items = NAV[role] || NAV.customer;

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  function handleLogout() {
    setOpen(false);
    logout({ silent: true });
    // Hard redirect: a client-side navigate('/') races the protected-route guard and lands on /login.
    window.location.assign('/');
  }

  const sidebar = (onClose) => (
    <div className="dark-texture flex h-full flex-col text-paper">
      <div className="flex items-center justify-between px-6 pb-6 pt-7">
        <Logo tone="paper" onClick={onClose} />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dashboard menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-paper/20 text-paper transition-colors hover:bg-paper/10"
          >
            <X className="h-4 w-4" strokeWidth={2.6} />
          </button>
        )}
      </div>

      <div className="px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-paper/75">
          <span className="h-1.5 w-1.5 rounded-full bg-flame" />
          {roleLabel(role)} workspace
        </span>
      </div>

      <nav aria-label="Dashboard navigation" className="mt-6 flex flex-1 flex-col gap-1.5 overflow-y-auto px-4">
        {items.map((item) => {
          const active = isActive(item, location.pathname);
          const Icon = item.Icon;

          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-extrabold transition-all duration-200 ${
                active
                  ? 'border-transparent bg-flame text-ink shadow-hard-sm'
                  : 'border-transparent text-paper/65 hover:bg-paper/10 hover:text-paper'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="m-4 rounded-[1.5rem] border border-paper/15 bg-paper/[0.07] p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-paper/25 bg-flame text-sm font-extrabold text-ink">
            {initials(user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{user?.name}</p>
            <p className="truncate text-xs text-paper/55">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-4 py-2 text-xs font-extrabold text-paper transition-colors hover:border-ink hover:bg-flame hover:text-ink"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={2.6} />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="paper-texture min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-ink/10 lg:block">
        {sidebar(null)}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-ink/10 bg-paper/90 px-5 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open dashboard menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink shadow-hard-sm"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo />
          <Link
            to="/shop"
            aria-label="Go to the shop"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white text-ink shadow-hard-sm"
          >
            <Store className="h-4 w-4" strokeWidth={2.4} />
          </Link>
        </header>

        <main className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-ink/60 backdrop-blur-sm"
          />
          <aside className="relative h-full w-72 max-w-[85vw] border-r border-ink/10 shadow-hard">
            {sidebar(() => setOpen(false))}
          </aside>
        </div>
      )}
    </div>
  );
}
