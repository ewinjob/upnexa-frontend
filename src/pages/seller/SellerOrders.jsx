import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  IndianRupee,
  MapPin,
  Package,
  Plus,
  ReceiptText,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { sellerService } from '../../services/seller.service.js';
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  pluralize,
} from '../../utils/format.js';

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    sellerService
      .getOrders()
      .then(({ data }) => {
        if (!cancelled) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your sales right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const totals = useMemo(() => {
    let units = 0;
    let revenue = 0;

    orders.forEach((order) => {
      if (order.orderStatus === 'cancelled') return;
      units += order.units;
      revenue += order.total;
    });

    return { orders: orders.length, units, revenue };
  }, [orders]);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Sales"
        title="Every order, item by item."
        text="Only your items from each customer order are shown below, along with where it is going and what it earned you."
        action={
          <Link to="/seller/products/new" className={btnPrimary}>
            <Plus className="h-4 w-4" strokeWidth={2.8} />
            Add a product
          </Link>
        }
      />

      {!loading && !error && orders.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[1.5rem] border border-ink/10 bg-white p-5 shadow-hard-sm">
            <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/50">
              <ReceiptText className="h-4 w-4" strokeWidth={2.4} />
              Orders
            </p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
              {totals.orders}
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-ink/10 bg-white p-5 shadow-hard-sm">
            <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/50">
              <Package className="h-4 w-4" strokeWidth={2.4} />
              Units sold
            </p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
              {totals.units}
            </p>
          </div>
          <div className="rounded-[1.5rem] border border-ink/10 bg-flame p-5 shadow-hard-sm">
            <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/70">
              <IndianRupee className="h-4 w-4" strokeWidth={2.4} />
              Revenue
            </p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em]">
              {formatCurrency(totals.revenue)}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-5" role="status" aria-label="Loading sales">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-56 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load your sales."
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
          Icon={ReceiptText}
          eyebrow="No sales yet"
          title="Your first sale will show up right here."
          text="Once a customer orders one of your live products, you will see the items, the delivery city and the amount you earned."
          action={
            <>
              <Link to="/seller/products/new" className={btnPrimary}>
                <Plus className="h-4 w-4" strokeWidth={2.8} />
                Add a product
              </Link>
              <Link to="/seller/products" className={btnLight}>
                View my products
              </Link>
            </>
          }
        />
      ) : (
        <>
          <p className="rounded-2xl border border-dashed border-ink/15 bg-white/60 px-4 py-3 text-xs font-semibold leading-relaxed text-ink/55">
            Revenue and units exclude cancelled orders. The admin updates delivery status, so check
            back to see orders move from placed to delivered.
          </p>

          <div className="space-y-5">
            {orders.map((order) => {
              const cancelled = order.orderStatus === 'cancelled';
              const customerName = order.customer?.name || order.shipping?.name || 'Customer';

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
                        {formatDateTime(order.createdAt)} · {pluralize(order.units, 'unit')} for
                        you
                      </p>
                    </div>
                    <StatusBadge status={order.orderStatus} />
                  </div>

                  <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto]">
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

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t-2 border-dashed border-ink/10 pt-3.5 text-xs font-semibold text-ink/55">
                        <span className="font-extrabold text-ink/75">{customerName}</span>
                        {order.customer?.email && <span>{order.customer.email}</span>}
                        {order.shipping?.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" strokeWidth={2.4} />
                            {order.shipping.city}, {order.shipping.state} —{' '}
                            {order.shipping.pincode}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-1.5 border-t-2 border-dashed border-ink/10 pt-4 lg:w-52 lg:items-end lg:border-l-2 lg:border-t-0 lg:pl-6 lg:pt-0 lg:text-right">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                        Your earnings
                      </p>
                      <p
                        className={`font-display text-2xl font-semibold tracking-[-0.02em] ${
                          cancelled ? 'text-ink/35 line-through' : ''
                        }`}
                      >
                        {formatCurrency(order.total)}
                      </p>
                      <p className="text-[11px] font-semibold text-ink/45">
                        {cancelled
                          ? 'Cancelled — stock returned, not counted in revenue.'
                          : `Items only · delivery fee is not included`}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
