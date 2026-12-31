import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import Logo from '../ui/Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const exploreLinks = [
  { label: 'Browse the shop', to: '/shop' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'The UpNexa difference', to: '/#difference' },
  { label: 'Categories', to: '/#categories' },
];

function accountLinksFor(user) {
  if (!user) {
    return [
      { label: 'Sell on UpNexa', to: '/register?role=seller' },
      { label: 'Log in', to: '/login' },
      { label: 'Create an account', to: '/register' },
    ];
  }
  if (user.role === 'seller') {
    return [
      { label: 'Seller studio', to: '/seller' },
      { label: 'My products', to: '/seller/products' },
      { label: 'My sales', to: '/seller/orders' },
    ];
  }
  if (user.role === 'admin') {
    return [
      { label: 'Admin desk', to: '/admin' },
      { label: 'Product approvals', to: '/admin/products' },
      { label: 'All orders', to: '/admin/orders' },
    ];
  }
  return [
    { label: 'My account', to: '/account' },
    { label: 'My orders', to: '/account/orders' },
    { label: 'Sell on UpNexa', to: '/register?role=seller' },
  ];
}

export default function Footer() {
  const { user } = useAuth();
  const accountLinks = accountLinksFor(user);

  return (
    <footer className="dark-texture border-t border-ink/10 text-paper">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.8fr_0.9fr]">
          <div>
            <Logo tone="paper" />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-paper/60">
              A marketplace for things that got better. Sellers start with an
              everyday product, add useful upgrades, and pass the better version
              on to you.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-paper/65">
              <ShieldCheck className="h-4 w-4 text-flame" strokeWidth={2.4} />
              Every listing reviewed before it goes live
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-flame">Explore</p>
            <ul className="mt-5 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-paper/70 transition-colors hover:text-paper"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-flame">Your desk</p>
            <ul className="mt-5 space-y-3">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-paper/70 transition-colors hover:text-paper"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-paper/10 pt-6 text-xs text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} UpNexa. Everyday things, upgraded.</p>
          <p>Built as a full-stack college project</p>
        </div>
      </div>
    </footer>
  );
}
