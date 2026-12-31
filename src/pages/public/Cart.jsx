import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import QuantityStepper from '../../components/ui/QuantityStepper.jsx';
import { btnDark, btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { FREE_SHIPPING_THRESHOLD } from '../../constants/catalog.js';
import { formatCurrency } from '../../utils/format.js';

export default function Cart() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, logout } = useAuth();
  const {
    items,
    count,
    itemsTotal,
    shippingFee,
    total,
    amountToFreeShipping,
    updateQuantity,
    removeItem,
  } = useCart();

  function handleRemove(item) {
    removeItem(item.productId);
    toast.info(`Removed “${item.title}” from your cart.`);
  }

  function handleSwitchAccount() {
    logout();
    navigate('/login', { state: { from: '/checkout' } });
  }

  if (items.length === 0) {
    return (
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
          <EmptyState
            Icon={ShoppingBag}
            eyebrow="Your cart"
            title="Your cart is waiting for an upgrade."
            text="Browse the shop and add something that got better on purpose. Visitors can fill a cart freely — you only need an account when you check out."
            action={
              <>
                <Link to="/shop" className={btnPrimary}>
                  Browse the shop
                  <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                </Link>
                {!user && (
                  <Link to="/register" className={btnLight}>
                    Create an account
                  </Link>
                )}
              </>
            }
          />
        </div>
      </section>
    );
  }

  const progress = Math.min(100, Math.round((itemsTotal / FREE_SHIPPING_THRESHOLD) * 100));
  const canCheckout = !user || user.role === 'customer';

  return (
    <section className="pb-20 pt-10 sm:pb-24 sm:pt-14">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
              Your cart
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
              Nearly <span className="italic text-moss">upgraded.</span>
            </h1>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
            Keep shopping
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <div className="divide-y-2 divide-ink/10 overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-hard-sm">
            {items.map((item) => (
              <article key={item.productId} className="flex gap-4 p-4 sm:gap-5 sm:p-5">
                <Link
                  to={`/product/${item.slug}`}
                  className="block h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-paper-deep sm:h-28 sm:w-28"
                >
                  <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-display text-xl font-semibold leading-[1.1] tracking-[-0.02em] transition-colors hover:text-moss"
                      >
                        {item.title}
                      </Link>
                      <p className="mt-1 text-xs font-semibold text-ink/50">
                        Sold by {item.sellerName}
                      </p>
                      <p className="mt-1.5 text-sm font-bold text-ink/65">
                        {formatCurrency(item.price)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${item.title} from cart`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 text-ink/55 transition-colors hover:border-ink hover:bg-flame hover:text-ink"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.3} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(next) => updateQuantity(item.productId, next)}
                      min={1}
                      max={Math.max(1, Math.min(item.stock || 1, 99))}
                      label={`Quantity for ${item.title}`}
                    />
                    <p className="font-display text-xl font-semibold tracking-[-0.02em]">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>

                  {item.stock < item.quantity && (
                    <p className="mt-2 text-xs font-bold text-berry">
                      Only {item.stock} left in stock — reduce the quantity before checkout.
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>

          <aside className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-hard lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
              Order summary
            </h2>

            <dl className="mt-5 space-y-3 text-sm font-semibold">
              <div className="flex justify-between gap-3">
                <dt className="text-ink/55">Items ({count})</dt>
                <dd>{formatCurrency(itemsTotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/55">Delivery</dt>
                <dd>
                  {shippingFee === 0 ? (
                    <span className="font-extrabold text-moss">Free</span>
                  ) : (
                    formatCurrency(shippingFee)
                  )}
                </dd>
              </div>
            </dl>

            {amountToFreeShipping > 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-ink/12 bg-paper p-4">
                <p className="text-xs font-bold text-ink/65">
                  Add <span className="text-ink">{formatCurrency(amountToFreeShipping)}</span>{' '}
                  more for free delivery.
                </p>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className="h-full rounded-full bg-moss transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-ink/10 bg-mist px-4 py-3 text-xs font-extrabold text-ink">
                <Truck className="h-4 w-4 shrink-0 text-moss" strokeWidth={2.4} />
                Free delivery unlocked on this order.
              </div>
            )}

            <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-ink/10 pt-4">
              <span className="text-sm font-extrabold uppercase tracking-[0.12em] text-ink/60">
                Total
              </span>
              <span className="font-display text-3xl font-semibold tracking-[-0.03em]">
                {formatCurrency(total)}
              </span>
            </div>

            <div className="mt-5">
              {canCheckout ? (
                <>
                  <Link to="/checkout" className={`${btnPrimary} w-full`}>
                    Proceed to checkout
                    <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                  </Link>
                  {!user && (
                    <p className="mt-3 text-center text-xs font-semibold leading-relaxed text-ink/50">
                      You&apos;ll log in or create a free customer account at checkout.{' '}
                      <Link
                        to="/register"
                        state={{ from: '/checkout' }}
                        className="font-extrabold text-ink underline decoration-moss/50 decoration-2 underline-offset-2"
                      >
                        Sign up
                      </Link>
                    </p>
                  )}
                </>
              ) : (
                <div className="rounded-2xl border border-ink/10 bg-butter p-4">
                  <p className="text-xs font-extrabold leading-relaxed text-ink/80">
                    Checkout is only available to customer accounts. You&apos;re signed in as{' '}
                    {user.role === 'admin' ? 'an admin' : 'a seller'}.
                  </p>
                  <button
                    type="button"
                    onClick={handleSwitchAccount}
                    className={`${btnDark} mt-3 w-full`}
                  >
                    <LogOut className="h-4 w-4" strokeWidth={2.5} />
                    Log out to shop as a customer
                  </button>
                </div>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11px] font-semibold leading-relaxed text-ink/45">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={2.4} />
              Secure checkout. Stock and prices are confirmed on the server when you place the
              order.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
