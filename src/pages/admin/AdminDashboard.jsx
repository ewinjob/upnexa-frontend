import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  IndianRupee,
  PackageCheck,
  ReceiptText,
  Store,
  Users,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { adminService } from '../../services/admin.service.js';
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  pluralize,
} from '../../utils/format.js';

const SHORTCUTS = [
  {
    to: '/admin/products?status=pending',
    label: 'Review product approvals',
    text: 'Approve listings or send them back with notes.',
    Icon: ClipboardCheck,
  },
  {
    to: '/admin/sellers',
    label: 'Manage sellers',
    text: 'Check performance and suspend or reactivate accounts.',
    Icon: Store,
  },
  {
    to: '/admin/orders',
    label: 'Monitor orders',
    text: 'Move orders forward or cancel before dispatch.',
    Icon: ReceiptText,
  },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    Promise.all([
      adminService.getDashboard(),
      adminService.getProducts({ status: 'pending' }),
    ])
      .then(([dashboardRes, queueRes]) => {
        if (cancelled) return;
        setData(dashboardRes.data);
        setQueue((queueRes.data.products || []).slice(0, 3));
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load the admin dashboard right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const stats = data?.stats;
  const recentOrders = data?.recentOrders || [];

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Admin control room"
        title="The whole marketplace, at a glance."
        text="Review new listings, keep an eye on sellers, and follow every order from placed to delivered."
        action={
          <Link to="/admin/products?status=pending" className={btnPrimary}>
            <ClipboardCheck className="h-4 w-4" strokeWidth={2.6} />
            Review products
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-6" role="status" aria-label="Loading admin dashboard">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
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
          title="We couldn't load the dashboard."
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
              to="/admin/products?status=pending"
              className="flex items-center gap-3 rounded-[1.5rem] border border-ink/10 bg-butter px-5 py-3.5 shadow-hard-sm transition-transform hover:-translate-y-0.5"
            >
              <ClipboardCheck className="h-5 w-5 shrink-0" strokeWidth={2.4} />
              <p className="flex-1 text-sm font-bold">
                {pluralize(stats.pendingProducts, 'listing')}{' '}
                {stats.pendingProducts === 1 ? 'is' : 'are'} waiting for review. Sellers can&apos;t
                sell until you approve them.
              </p>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} />
            </Link>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              label="Revenue"
              value={formatCurrency(stats.revenue)}
              Icon={IndianRupee}
              accent="flame"
              hint="All paid orders — cancelled orders excluded."
            />
            <StatCard
              label="Total orders"
              value={stats.totalOrders}
              Icon={ReceiptText}
              accent="ink"
              hint="Across every status, including cancelled."
            />
            <StatCard
              label="Pending approvals"
              value={stats.pendingProducts}
              Icon={ClipboardCheck}
              accent="butter"
              hint={
                stats.pendingProducts > 0
                  ? 'Waiting for your review right now.'
                  : 'The review queue is empty. Nice.'
              }
            />
            <StatCard
              label="Sellers"
              value={`${stats.activeSellers} / ${stats.totalSellers}`}
              Icon={Store}
              accent="moss"
              hint="Active sellers out of all registered sellers."
            />
            <StatCard
              label="Customers"
              value={stats.totalCustomers}
              Icon={Users}
              accent="mist"
              hint="Registered shopper accounts."
            />
            <StatCard
              label="Live products"
              value={stats.approvedProducts}
              Icon={PackageCheck}
              accent="paper"
              hint="Approved listings visible in the shop."
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                  Recent orders
                </h2>
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
                >
                  View all orders
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="mt-5 rounded-[1.5rem] border border-dashed border-ink/15 bg-paper px-5 py-8 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-butter shadow-hard-sm">
                    <ReceiptText className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                    No orders yet.
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/60">
                    When customers check out, their orders land here so you and the sellers can
                    track them.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y-2 divide-ink/10">
                  {recentOrders.map((order) => (
                    <li
                      key={order._id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-2 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold">{order.orderNumber}</p>
                        <p className="mt-0.5 text-xs font-semibold text-ink/50">
                          {order.customer?.name || order.shipping?.name || 'Customer'} ·{' '}
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-semibold">
                          {formatCurrency(order.total)}
                        </span>
                        <StatusBadge status={order.orderStatus} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-5">
              <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                    Next up for review
                  </h2>
                  <span className="rounded-full border border-ink/10 bg-butter px-2.5 py-0.5 text-[10px] font-extrabold">
                    {stats.pendingProducts}
                  </span>
                </div>

                {queue.length === 0 ? (
                  <div className="mt-4 rounded-[1.5rem] border border-dashed border-ink/15 bg-paper px-4 py-6 text-center">
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-moss text-paper">
                      <CheckCircle2 className="h-5 w-5" strokeWidth={2.5} />
                    </span>
                    <p className="mt-3 text-sm font-extrabold">All caught up.</p>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-ink/55">
                      No listings are waiting for review right now.
                    </p>
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {queue.map((product) => (
                      <li key={product._id} className="flex items-center gap-3">
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-paper-deep">
                          <ProductImage
                            src={product.image?.url}
                            alt={product.title}
                            className="h-full w-full"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-extrabold">{product.title}</p>
                          <p className="truncate text-xs font-semibold text-ink/50">
                            {product.seller?.shopName || product.seller?.name || 'Unknown seller'}{' '}
                            · {formatCurrency(product.price)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <Link
                  to="/admin/products?status=pending"
                  className={`${btnLight} mt-5 w-full`}
                >
                  Open product approvals
                </Link>
              </div>

              <div className="rounded-[2rem] border border-ink/10 bg-ink p-5 text-paper shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-paper/45">
                  Admin shortcuts
                </p>
                <ul className="mt-3 space-y-1">
                  {SHORTCUTS.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="group flex items-start gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-paper/10"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-paper/25 bg-paper/10 text-flame">
                          <item.Icon className="h-4 w-4" strokeWidth={2.3} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-extrabold">{item.label}</span>
                          <span className="mt-0.5 block text-xs font-semibold leading-relaxed text-paper/55">
                            {item.text}
                          </span>
                        </span>
                        <ArrowRight
                          className="mt-1.5 h-4 w-4 shrink-0 text-paper/35 transition-transform group-hover:translate-x-0.5 group-hover:text-flame"
                          strokeWidth={2.5}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
