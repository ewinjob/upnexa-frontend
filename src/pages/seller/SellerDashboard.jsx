import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  Plus,
  ReceiptText,
  Store,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { sellerService } from '../../services/seller.service.js';
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  pluralize,
} from '../../utils/format.js';

export default function SellerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    sellerService
      .getDashboard()
      .then(({ data: payload }) => {
        if (!cancelled) setData(payload);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your dashboard right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const displayName = (user?.shopName || firstName).replace(/\.+$/, '');
  const stats = data?.stats;
  const recentSales = data?.recentSales || [];

  const totalCatalogue = stats
    ? stats.approvedProducts + stats.pendingProducts + stats.rejectedProducts
    : 0;
  const share = (count) => (totalCatalogue > 0 ? `${(count / totalCatalogue) * 100}%` : '0%');

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Seller studio"
        title={`Welcome back, ${displayName}.`}
        text="Your listings, your sales and what needs attention — all in one place."
        action={
          <Link to="/seller/products/new" className={btnPrimary}>
            <Plus className="h-4 w-4" strokeWidth={2.8} />
            Add a product
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-6" role="status" aria-label="Loading seller dashboard">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="h-36 animate-pulse rounded-[1.5rem] border border-ink/10 bg-white"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-[2rem] border border-ink/10 bg-white" />
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load your dashboard."
          text={error}
          action={
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className={btnPrimary}
            >
              Try again
            </button>
          }
        />
      ) : (
        <>
          {stats.pendingProducts > 0 && (
            <Link
              to="/seller/products"
              className="flex items-center gap-3 rounded-[1.5rem] border border-ink/10 bg-butter px-5 py-3.5 shadow-hard-sm transition-transform hover:-translate-y-0.5"
            >
              <Clock className="h-5 w-5 shrink-0" strokeWidth={2.4} />
              <p className="flex-1 text-sm font-bold">
                {pluralize(stats.pendingProducts, 'product')}{' '}
                {stats.pendingProducts === 1 ? 'is' : 'are'} waiting for admin review. Editing
                keeps {stats.pendingProducts === 1 ? 'it' : 'them'} in the queue.
              </p>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} />
            </Link>
          )}

          {stats.rejectedProducts > 0 && (
            <Link
              to="/seller/products"
              className="flex items-center gap-3 rounded-[1.5rem] border border-ink/10 bg-flame/20 px-5 py-3.5 shadow-hard-sm transition-transform hover:-translate-y-0.5"
            >
              <AlertTriangle className="h-5 w-5 shrink-0" strokeWidth={2.4} />
              <p className="flex-1 text-sm font-bold">
                {pluralize(stats.rejectedProducts, 'product')} need
                {stats.rejectedProducts === 1 ? 's' : ''} changes before going live. Read the admin
                note and resubmit.
              </p>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} />
            </Link>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Revenue"
              value={formatCurrency(stats.revenue)}
              Icon={IndianRupee}
              accent="flame"
              hint="For your items only. Cancelled orders are excluded."
            />
            <StatCard
              label="Units sold"
              value={stats.unitsSold}
              Icon={Package}
              accent="moss"
              hint="Individual items sold across all orders."
            />
            <StatCard
              label="Sales orders"
              value={stats.totalSalesOrders}
              Icon={ReceiptText}
              accent="ink"
              hint="Orders that include at least one of your products."
            />
            <StatCard
              label="Live products"
              value={stats.approvedProducts}
              Icon={Store}
              accent="butter"
              hint={`${pluralize(stats.totalProducts, 'product')} in your catalogue.`}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                  Recent sales
                </h2>
                <Link
                  to="/seller/orders"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
                >
                  View all sales
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </Link>
              </div>

              {recentSales.length === 0 ? (
                <div className="mt-5 rounded-[1.5rem] border border-dashed border-ink/15 bg-paper px-5 py-8 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-butter shadow-hard-sm">
                    <ReceiptText className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                    No sales yet.
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/60">
                    {stats.approvedProducts > 0
                      ? 'Your live products are in the shop. The moment a customer orders one, the sale shows up here.'
                      : 'Get a product approved and into the shop first — then every order shows up here.'}
                  </p>
                  {stats.approvedProducts === 0 && (
                    <Link to="/seller/products/new" className={`${btnPrimary} mt-5`}>
                      Add a product
                    </Link>
                  )}
                </div>
              ) : (
                <ul className="mt-4 divide-y-2 divide-ink/10">
                  {recentSales.map((sale, index) => (
                    <li
                      key={`${sale.orderNumber}-${sale.title}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-2 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">{sale.title}</p>
                        <p className="mt-0.5 text-xs font-semibold text-ink/50">
                          {sale.customerName} · {sale.orderNumber} · {formatDate(sale.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-ink/45">×{sale.quantity}</span>
                        <span className="font-display text-lg font-semibold">
                          {formatCurrency(sale.lineTotal)}
                        </span>
                        <StatusBadge status={sale.orderStatus} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-5">
              <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/45">
                  Catalogue snapshot
                </p>
                <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
                  {pluralize(totalCatalogue, 'product')}
                </p>

                {totalCatalogue > 0 && (
                  <div className="mt-3 flex h-3 overflow-hidden rounded-full border border-ink/10 bg-white">
                    {stats.approvedProducts > 0 && (
                      <span
                        className="bg-moss"
                        style={{ width: share(stats.approvedProducts) }}
                        title={`${stats.approvedProducts} live`}
                      />
                    )}
                    {stats.pendingProducts > 0 && (
                      <span
                        className="bg-butter"
                        style={{ width: share(stats.pendingProducts) }}
                        title={`${stats.pendingProducts} in review`}
                      />
                    )}
                    {stats.rejectedProducts > 0 && (
                      <span
                        className="bg-berry"
                        style={{ width: share(stats.rejectedProducts) }}
                        title={`${stats.rejectedProducts} need changes`}
                      />
                    )}
                  </div>
                )}

                <dl className="mt-4 space-y-2.5 text-sm font-semibold">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-ink/60">
                      <span className="h-2.5 w-2.5 rounded-full border border-ink bg-moss" />
                      Live in shop
                    </dt>
                    <dd className="font-extrabold">{stats.approvedProducts}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-ink/60">
                      <span className="h-2.5 w-2.5 rounded-full border border-ink bg-butter" />
                      In review
                    </dt>
                    <dd className="font-extrabold">{stats.pendingProducts}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-ink/60">
                      <span className="h-2.5 w-2.5 rounded-full border border-ink bg-berry" />
                      Needs changes
                    </dt>
                    <dd className="font-extrabold">{stats.rejectedProducts}</dd>
                  </div>
                </dl>

                <Link to="/seller/products" className={`${btnLight} mt-5 w-full`}>
                  Manage products
                </Link>
              </div>

              <div className="rounded-[2rem] border border-ink/10 bg-mist p-5 shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/50">
                  Seller tip
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm font-bold leading-relaxed text-ink/75">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-moss" strokeWidth={2.4} />
                  Upgrades that solve one clear problem get approved faster and sell better. Show
                  the difference, not just the features.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
