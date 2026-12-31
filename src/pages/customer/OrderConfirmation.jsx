import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  SearchX,
} from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import { PageLoader } from '../../components/ui/Spinner.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { ORDER_STATUS_META } from '../../constants/catalog.js';
import { orderService } from '../../services/order.service.js';
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
} from '../../utils/format.js';

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setError('');

    orderService
      .getMyOrder(orderNumber)
      .then(({ data }) => {
        if (!cancelled) setOrder(data.order);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(getErrorMessage(err, 'Could not load this order right now.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderNumber, reloadKey]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <PageLoader label="Fetching your receipt…" />
      </div>
    );
  }

  if (notFound) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <EmptyState
          Icon={SearchX}
          eyebrow="Order not found"
          title="We couldn't find that order."
          text="It may belong to a different account, or the order number is slightly off. Check your order history to find it."
          action={
            <>
              <Link to="/account/orders" className={btnPrimary}>
                View my orders
              </Link>
              <Link to="/shop" className={btnLight}>
                Browse the shop
              </Link>
            </>
          }
        />
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load this order."
          text={error || 'Please try again in a moment.'}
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
      </section>
    );
  }

  const firstName = order.shipping?.name?.split(' ')[0] || 'there';
  const statusText =
    ORDER_STATUS_META[order.orderStatus]?.text || 'We will keep you posted about your order.';
  const codPending = order.paymentMethod === 'cod' && order.paymentStatus !== 'paid';

  return (
    <section className="pb-20 pt-10 sm:pb-24 sm:pt-14">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-0">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-white p-6 shadow-hard sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[2.5rem] border-moss/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-butter/50 blur-2xl"
          />

          <div className="relative flex flex-col gap-7 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-moss px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-paper">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.6} />
                Order confirmed
              </span>
              <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
                It&apos;s officially <span className="italic text-moss">upgraded.</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/65">
                Thanks {firstName} — your order is in. The seller can see it now and will pack it
                shortly. Keep this page handy as your receipt.
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border border-ink/10 bg-paper px-5 py-4 shadow-hard-sm">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                Order number
              </p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.01em]">
                {order.orderNumber}
              </p>
              <p className="mt-1 text-xs font-semibold text-ink/50">
                {formatDateTime(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="relative mt-7 flex flex-wrap gap-3">
            <Link to="/account/orders" className={btnPrimary}>
              View my orders
              <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
            </Link>
            <Link to="/shop" className={btnLight}>
              Keep shopping
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
          <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                In this order
              </h2>
              <StatusBadge status={order.orderStatus} />
            </div>

            <ul className="mt-4 divide-y-2 divide-ink/10">
              {order.items.map((item) => (
                <li
                  key={item._id || `${item.product}-${item.title}`}
                  className="flex items-center gap-4 py-4 first:pt-1 last:pb-0"
                >
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-paper-deep sm:h-20 sm:w-20">
                    <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-semibold leading-tight tracking-[-0.015em]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-ink/50">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-lg font-semibold">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-2xl border border-ink/10 bg-paper px-4 py-3 text-xs font-semibold leading-relaxed text-ink/60">
              <span className="font-extrabold text-ink">What happens next:</span> {statusText}
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                Payment &amp; totals
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {order.paymentMethod === 'card' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-mist px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink">
                    <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.6} />
                    Paid · {order.cardBrand || 'Card'} •••• {order.cardLast4}
                  </span>
                ) : order.paymentMethod === 'cod' ? (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink ${
                      codPending ? 'bg-butter' : 'bg-mist'
                    }`}
                  >
                    {codPending ? (
                      <Banknote className="h-3.5 w-3.5" strokeWidth={2.6} />
                    ) : (
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.6} />
                    )}
                    {codPending ? 'Cash on Delivery · Pay on delivery' : 'Paid · Cash on Delivery'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-mist px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink">
                    <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.6} />
                    Paid
                  </span>
                )}
              </div>
              {codPending && (
                <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink/50">
                  Pay{' '}
                  <span className="font-extrabold text-ink/70">
                    {formatCurrency(order.total)}
                  </span>{' '}
                  in cash when your order arrives.
                </p>
              )}
              {order.paymentRef && (
                <p className="mt-2 text-[11px] font-semibold leading-relaxed text-ink/50">
                  Payment reference{' '}
                  <span className="font-extrabold text-ink/70">{order.paymentRef}</span>
                </p>
              )}

              <dl className="mt-4 space-y-2.5 text-sm font-semibold">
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
              </dl>

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-ink/10 pt-4">
                <span className="text-sm font-extrabold uppercase tracking-[0.12em] text-ink/60">
                  Total
                </span>
                <span className="font-display text-3xl font-semibold tracking-[-0.03em]">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>

            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                Delivering to
              </h2>
              <div className="mt-3 space-y-0.5 text-sm font-semibold leading-relaxed text-ink/70">
                <p className="font-extrabold text-ink">{order.shipping?.name}</p>
                <p>{order.shipping?.address}</p>
                <p>
                  {order.shipping?.city}, {order.shipping?.state} — {order.shipping?.pincode}
                </p>
                <p className="pt-1 text-ink/55">Phone: {order.shipping?.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
