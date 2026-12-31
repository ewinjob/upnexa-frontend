import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Package,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { orderService } from '../../services/order.service.js';
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  initials,
} from '../../utils/format.js';

export default function AccountDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    orderService
      .getMyOrders()
      .then(({ data }) => {
        if (!cancelled) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your account right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const stats = useMemo(() => {
    const active = orders.filter((order) =>
      ['placed', 'packed', 'shipped'].includes(order.orderStatus)
    ).length;
    const delivered = orders.filter((order) => order.orderStatus === 'delivered').length;
    const spent = orders
      .filter((order) => order.orderStatus !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);

    return { total: orders.length, active, delivered, spent };
  }, [orders]);

  const firstName = user?.name?.split(' ')[0] || 'there';
  const recentOrders = orders.slice(0, 4);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="My account"
        title={`Welcome back, ${firstName}.`}
        text="Track your orders, see what is on the way, and keep an eye on your upgrades."
        action={
          <Link to="/shop" className={btnPrimary}>
            Browse the shop
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-6" role="status" aria-label="Loading account overview">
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
          title="We couldn't load your overview."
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total orders" value={stats.total} Icon={Package} accent="ink" hint="All orders placed from this account." />
            <StatCard label="In progress" value={stats.active} Icon={Truck} accent="butter" hint="Placed, packed or shipped." />
            <StatCard label="Delivered" value={stats.delivered} Icon={CheckCircle2} accent="moss" hint="Upgrades that made it home." />
            <StatCard label="Total spent" value={formatCurrency(stats.spent)} Icon={IndianRupee} accent="flame" hint="Excludes cancelled orders." />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                  Recent orders
                </h2>
                <Link
                  to="/account/orders"
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
                >
                  View all orders
                  <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <div className="mt-5 rounded-[1.5rem] border border-dashed border-ink/15 bg-paper px-5 py-8 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-ink/10 bg-butter shadow-hard-sm">
                    <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <p className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                    No orders yet.
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink/60">
                    When you place your first order, it will show up here with live status
                    updates from the seller and admin.
                  </p>
                  <Link to="/shop" className={`${btnPrimary} mt-5`}>
                    Find your first upgrade
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 divide-y-2 divide-ink/10">
                  {recentOrders.map((order) => {
                    const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

                    return (
                      <li
                        key={order._id}
                        className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-2 last:pb-0"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/order-confirmation/${order.orderNumber}`}
                            className="font-display text-lg font-semibold tracking-[-0.015em] transition-colors hover:text-moss"
                          >
                            {order.orderNumber}
                          </Link>
                          <p className="mt-0.5 text-xs font-semibold text-ink/50">
                            {formatDate(order.createdAt)} · {units}{' '}
                            {units === 1 ? 'item' : 'items'}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-display text-lg font-semibold">
                            {formatCurrency(order.total)}
                          </span>
                          <StatusBadge status={order.orderStatus} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="space-y-5">
              <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/45">
                  Account details
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-sm font-extrabold text-paper">
                    {initials(user?.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold leading-tight tracking-[-0.015em]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs font-semibold text-ink/50">{user?.email}</p>
                  </div>
                </div>
                <dl className="mt-4 space-y-2 border-t-2 border-dashed border-ink/10 pt-4 text-xs font-semibold">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink/50">Account type</dt>
                    <dd className="font-extrabold">Customer</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink/50">Phone</dt>
                    <dd className="font-extrabold">{user?.phone || 'Not added yet'}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-[2rem] border border-ink/10 bg-butter p-5 shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/55">
                  Good to know
                </p>
                <p className="mt-2 text-sm font-bold leading-relaxed text-ink/80">
                  Changed your mind? You can cancel an order for free while it is still marked{' '}
                  <span className="rounded-full border border-ink/25 bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide">
                    Placed
                  </span>
                  . After that, the seller is already packing it.
                </p>
                <Link to="/account/orders" className={`${btnLight} mt-4 w-full`}>
                  Manage my orders
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
