import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Package, ShoppingBag } from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary, btnSmallLight } from '../../components/ui/buttonStyles.js';
import { ORDER_STATUS_META } from '../../constants/catalog.js';
import { useToast } from '../../context/ToastContext.jsx';
import { orderService } from '../../services/order.service.js';
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
} from '../../utils/format.js';

export default function AccountOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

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
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your orders right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);

    try {
      const { data } = await orderService.cancelOrder(cancelTarget._id);
      setOrders((current) =>
        current.map((order) => (order._id === data.order._id ? data.order : order))
      );
      toast.success(data.message || 'Order cancelled and stock restored.');
      setCancelTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel this order.'));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="My orders"
        title="Every upgrade, tracked."
        text="See what you ordered, where it is, and cancel while an order is still being prepared."
        action={
          <Link to="/shop" className={btnLight}>
            Keep shopping
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </Link>
        }
      />

      {loading ? (
        <div className="space-y-5" role="status" aria-label="Loading orders">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load your orders."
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
          Icon={ShoppingBag}
          eyebrow="No orders yet"
          title="Your order history starts with one good upgrade."
          text="Browse the shop, add something better to your cart and check out — your orders will appear here with live status updates."
          action={
            <Link to="/shop" className={btnPrimary}>
              Browse the shop
              <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const units = order.items.reduce((sum, item) => sum + item.quantity, 0);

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
                      Placed {formatDateTime(order.createdAt)} · {units}{' '}
                      {units === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <StatusBadge status={order.orderStatus} />
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto]">
                  <div>
                    <ul className="space-y-3">
                      {order.items.map((item) => (
                        <li
                          key={item._id || `${item.product}-${item.title}`}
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

                    <p className="mt-4 flex items-start gap-2 text-xs font-semibold leading-relaxed text-ink/55">
                      <Package className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
                      {ORDER_STATUS_META[order.orderStatus]?.text}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-3 border-t-2 border-dashed border-ink/10 pt-4 lg:w-56 lg:items-end lg:border-l-2 lg:border-t-0 lg:pl-6 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                        Order total
                      </p>
                      <p className="mt-0.5 font-display text-2xl font-semibold tracking-[-0.02em]">
                        {formatCurrency(order.total)}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-ink/45">
                        {order.shippingFee === 0
                          ? 'Includes free delivery'
                          : `Includes ${formatCurrency(order.shippingFee)} delivery`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <Link
                        to={`/order-confirmation/${order.orderNumber}`}
                        className={btnSmallLight}
                      >
                        View receipt
                      </Link>
                      {order.orderStatus === 'placed' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(order)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame"
                        >
                          Cancel order
                        </button>
                      )}
                    </div>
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
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.orderNumber || ''} hasn't been packed yet. Cancelling returns the stock to the seller and cannot be undone.`}
        confirmLabel="Cancel order"
        cancelLabel="Keep my order"
        tone="danger"
      />
    </div>
  );
}
