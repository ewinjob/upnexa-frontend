import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Menu, ShoppingBag, X } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { roleHome, roleLabel, useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { initials } from '../../utils/format.js';

const links = [
  { label: 'Shop', to: '/shop' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Categories', to: '/#categories' },
  { label: 'For sellers', to: '/#for-sellers' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { count } = useCart();

  const showCart = !user || user.role === 'customer';
  const firstName = user?.name?.split(' ')[0] || '';

  useEffect(() => {
    setOpen(false);
  }, [location.key]);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
        <Logo onClick={() => setOpen(false)} />

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          {links.map((link) => {
            const active =
              link.to === '/shop' && location.pathname.startsWith('/shop');

            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`relative text-sm font-semibold transition-colors duration-200 after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:bg-moss after:transition-all after:duration-300 hover:text-ink hover:after:w-full ${
                  active ? 'text-ink after:w-full' : 'text-ink/65 after:w-0'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {showCart && (
            <Link
              to="/cart"
              aria-label={`Cart with ${count} ${count === 1 ? 'item' : 'items'}`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-hard"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={2.3} />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-ink/10 bg-flame px-1 text-[10px] font-extrabold text-ink">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <>
              <Link
                to={roleHome(user.role)}
                className="flex items-center gap-2.5 rounded-full border border-ink/10 bg-white py-1.5 pl-1.5 pr-4 shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-[11px] font-extrabold text-paper">
                  {initials(user.name)}
                </span>
                <span className="flex flex-col text-left leading-none">
                  <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                    {roleLabel(user.role)}
                  </span>
                  <span className="mt-0.5 max-w-28 truncate text-sm font-extrabold">
                    {firstName}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame hover:shadow-hard"
              >
                <LogOut className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-sm font-extrabold text-ink/70 transition-colors hover:text-ink"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-flame px-5 py-2.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard"
              >
                Sign up
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.7} />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5 lg:hidden">
          {showCart && (
            <Link
              to="/cart"
              aria-label={`Cart with ${count} ${count === 1 ? 'item' : 'items'}`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white text-ink shadow-hard-sm"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={2.3} />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-ink/10 bg-flame px-1 text-[10px] font-extrabold text-ink">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink shadow-hard-sm transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-ink/10 bg-paper px-5 pb-6 pt-4 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-ink/10 py-3.5 font-display text-2xl font-semibold tracking-tight"
              >
                {link.label}
                <ArrowUpRight className="h-5 w-5 text-moss" strokeWidth={2.5} />
              </Link>
            ))}
          </nav>

          {user ? (
            <div className="mt-5">
              <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 shadow-hard-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
                  {initials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">{user.name}</p>
                  <p className="truncate text-xs font-semibold text-ink/50">
                    {roleLabel(user.role)} · {user.email}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Link
                  to={roleHome(user.role)}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-flame px-4 py-3 text-sm font-extrabold text-ink shadow-hard-sm"
                >
                  {user.role === 'admin'
                    ? 'Admin desk'
                    : user.role === 'seller'
                      ? 'Seller studio'
                      : 'My account'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-ink shadow-hard-sm"
                >
                  <LogOut className="h-4 w-4" strokeWidth={2.5} />
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center rounded-full border border-ink/10 bg-white px-4 py-3 text-sm font-extrabold text-ink shadow-hard-sm"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-flame px-4 py-3 text-sm font-extrabold text-ink shadow-hard-sm"
              >
                Sign up
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
