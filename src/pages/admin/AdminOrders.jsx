import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeCheck,
  Banknote,
  MapPin,
  PackageSearch,
  Search,
  X,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import {
  btnLight,
  btnPrimary,
  btnSmallDark,
  btnSmallMoss,
} from '../../components/ui/buttonStyles.js';
import { inputClass } from '../../components/ui/Field.jsx';
import { NEXT_ORDER_ACTIONS } from '../../constants/catalog.js';
import { useToast } from '../../context/ToastContext.jsx';
import { adminService } from '../../services/admin.service.js';
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
} from '../../utils/format.js';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'placed', label: 'Placed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminOrders() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') || 'all';
  const status = STATUS_TABS.some((tab) => tab.value === rawStatus) ? rawStatus : 'all';
  const q = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(q);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [updating, setUpdating] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) next.set('q', trimmed);
          else next.delete('q');
          return next;
        },
        { replace: true }
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    adminService
      .getOrders({
        ...(status !== 'all' ? { status } : {}),
        ...(q ? { search: q } : {}),
      })
      .then(({ data }) => {
        if (!cancelled) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load orders right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, q, reloadKey]);

  function setStatusTab(value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === 'all') next.delete('status');
      else next.set('status', value);
      return next;
    });
  }

  function clearFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  async function handleStatusChange(order, nextStatus) {
    setUpdating({ id: order._id, status: nextStatus });

    try {
      const { data } = await adminService.updateOrderStatus(order._id, nextStatus);
      toast.success(data.message || `Order marked as ${nextStatus}.`);

      setOrders((current) => {
        if (status !== 'all' && nextStatus !== status) {
          return current.filter((item) => item._id !== order._id);
        }
        return current.map((item) =>
          item._id === order._id
            ? { ...item, orderStatus: data.order?.orderStatus || nextStatus }
            : item
        );
      });
      setCancelTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update this order.'));
    } finally {
      setUpdating(null);
    }
  }

  const hasActiveFilters = status !== 'all' || Boolean(q);
  const cancelling =
    Boolean(cancelTarget) &&
    updating?.id === cancelTarget._id &&
    updating?.status === 'cancelled';

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Orders"
        title="Every order, from placed to delivered."
        text="Move orders along as they progress. If you cancel before dispatch, the stock goes straight back to the seller."
      />

      <div className="space-y-4 rounded-[1.5rem] border border-ink/10 bg-white p-4 shadow-hard-sm sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
            strokeWidth={2.5}
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by order number, customer name or phone…"
            aria-label="Search orders"
            className={`${inputClass} pl-10 pr-11`}
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-ink/10 bg-white text-ink transition-colors hover:bg-flame"
            >
              <X className="h-3 w-3" strokeWidth={3} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusTab(tab.value)}
                className={`inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-extrabold transition-all duration-200 ${
                  active
                    ? 'bg-ink text-paper shadow-hard-sm'
                    : 'bg-white text-ink hover:-translate-y-0.5 hover:bg-paper'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-5" role="status" aria-label="Loading orders">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load orders."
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
      ) : orders.length === 0 ? (
        <EmptyState
          Icon={PackageSearch}
          eyebrow={hasActiveFilters ? 'No matches' : 'Orders'}
          title={hasActiveFilters ? 'No orders match this view.' : 'No orders have been placed yet.'}
          text={
            hasActiveFilters
              ? 'Try a different status tab or search term to find the order you are looking for.'
              : 'As soon as a customer checks out, the order appears here with everything you need to move it forward.'
          }
          action={
            hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className={btnLight}>
                Clear filters
              </button>
            ) : (
              <Link to="/admin" className={btnLight}>
                Back to dashboard
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const actions = NEXT_ORDER_ACTIONS[order.orderStatus] || [];
            const busy = updating?.id === order._id;
            const customerName = order.customer?.name || order.shipping?.name || 'Customer';
            const codPending = order.paymentMethod === 'cod' && order.paymentStatus !== 'paid';
            const paymentLabel =
              order.paymentMethod === 'card'
                ? `Paid · ${order.cardBrand || 'Card'} •••• ${order.cardLast4 || ''}`
                : order.paymentMethod === 'cod'
                  ? codPending
                    ? 'Cash on Delivery · Collect on delivery'
                    : 'Paid · Cash on Delivery'
                  : 'Paid';

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-hard-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-paper/60 px-5 py-4 sm:px-6">
                  <div>
                    <p className="font-display text-xl font-semibold tracking-[-0.02em]">
                      {order.orderNumber}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-ink/50">
                      {formatDateTime(order.createdAt)} · {customerName}
                      {order.customer?.email ? ` · ${order.customer.email}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={order.orderStatus} />
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_290px]">
                  <div>
                    <ul className="space-y-3">
                      {order.items.map((item, index) => (
                        <li
                          key={item._id || `${item.title}-${index}`}
                          className="flex items-center gap-3"
                        >
                          <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-paper-deep">
                            <ProductImage
                              src={item.imageUrl}
                              alt={item.title}
                              className="h-full w-full"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold">{item.title}</p>
                            <p className="text-xs font-semibold text-ink/50">
                              {item.quantity} × {formatCurrency(item.unitPrice)}
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-extrabold">
                            {formatCurrency(item.unitPrice * item.quantity)}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 rounded-2xl border border-ink/10 bg-paper px-4 py-3 text-xs font-semibold leading-relaxed text-ink/65">
                      <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Ship to
                      </p>
                      <p className="mt-1 font-extrabold text-ink">
                        {order.shipping?.name} · {order.shipping?.phone}
                      </p>
                      <p>{order.shipping?.address}</p>
                      <p>
                        {order.shipping?.city}, {order.shipping?.state} —{' '}
                        {order.shipping?.pincode}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border-t-2 border-dashed border-ink/10 pt-4 lg:border-l-2 lg:border-t-0 lg:pl-6 lg:pt-0">
                    <dl className="space-y-2 text-sm font-semibold">
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink/55">Items total</dt>
                        <dd>{formatCurrency(order.itemsTotal)}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-ink/55">Delivery</dt>
                        <dd>
                          {order.shippingFee === 0 ? (
                            <span className="font-extrabold text-moss">Free</span>
                          ) : (
                            formatCurrency(order.shippingFee)
                          )}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-3 border-t border-ink/10 pt-3">
                        <dt className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/60">
                          Total
                        </dt>
                        <dd className="font-display text-2xl font-semibold tracking-[-0.02em]">
                          {formatCurrency(order.total)}
                        </dd>
                      </div>
                    </dl>

                    <div
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-ink/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink ${
                        codPending ? 'bg-butter' : 'bg-mist'
                      }`}
                    >
                      {codPending ? (
                        <Banknote className="h-3.5 w-3.5" strokeWidth={2.6} />
                      ) : (
                        <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.6} />
                      )}
                      {paymentLabel}
                    </div>
                    {order.paymentRef && (
                      <p className="text-[10px] font-semibold text-ink/45">
                        Payment ref {order.paymentRef}
                      </p>
                    )}

                    {actions.length > 0 ? (
                      <div className="mt-1 flex flex-col gap-2.5">
                        {actions.map((action) =>
                          action.danger ? (
                            <button
                              key={action.status}
                              type="button"
                              onClick={() => setCancelTarget(order)}
                              disabled={busy}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-2 text-xs font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-berry hover:bg-berry hover:text-paper disabled:pointer-events-none disabled:opacity-50"
                            >
                              {action.label}
                            </button>
                          ) : (
                            <button
                              key={action.status}
                              type="button"
                              onClick={() => handleStatusChange(order, action.status)}
                              disabled={busy}
                              className={
                                action.status === 'delivered' ? btnSmallMoss : btnSmallDark
                              }
                            >
                              {busy && updating?.status === action.status && (
                                <Spinner className="h-3.5 w-3.5" />
                              )}
                              {action.label}
                            </button>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] font-semibold leading-relaxed text-ink/45">
                        {order.orderStatus === 'delivered'
                          ? 'Delivered — this order is complete.'
                          : 'Cancelled — stock has been returned to the seller.'}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => !cancelling && setCancelTarget(null)}
        onConfirm={() => cancelTarget && handleStatusChange(cancelTarget, 'cancelled')}
        loading={cancelling}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.orderNumber || ''} will be cancelled and its stock returned to the sellers. The customer will see it as cancelled. This cannot be undone.`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        tone="danger"
      />
    </div>
  );
}
