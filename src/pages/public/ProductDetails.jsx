import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  LogOut,
  SearchX,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import ProductImage from '../../components/ui/ProductImage.jsx';
import QuantityStepper from '../../components/ui/QuantityStepper.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { PageLoader } from '../../components/ui/Spinner.jsx';
import { btnDark, btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { productService } from '../../services/product.service.js';
import {
  discountPercent,
  formatCurrency,
  getErrorMessage,
  initials,
} from '../../utils/format.js';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, logout } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setLoadError('');
    setQuantity(1);

    productService
      .getProduct(slug)
      .then(({ data }) => {
        if (cancelled) return;
        setProduct(data.product);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setLoadError(getErrorMessage(err, 'Could not load this product right now.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, reloadKey]);

  const canBuy = !user || user.role === 'customer';

  function handleLogoutForShopping() {
    logout();
    toast.info('Logged out. Sign in with a customer account when you are ready to order.');
  }

  function handleAddToCart(goToCheckout) {
    if (!product) return;
    if (product.stock <= 0) {
      toast.error('This product is sold out right now.');
      return;
    }

    addItem(product, quantity);
    toast.success(
      goToCheckout
        ? 'Added to your cart. Opening checkout…'
        : `Added ${quantity} × ${product.title} to your cart.`
    );

    if (goToCheckout) navigate('/checkout');
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <PageLoader label="Opening the product…" />
      </div>
    );
  }

  if (notFound) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <EmptyState
          Icon={SearchX}
          eyebrow="404 · Product not found"
          title="That upgrade isn't on the shelf."
          text="It may have been removed, or it is still waiting for admin approval. There are plenty of other good things in the shop."
          action={
            <>
              <Link to="/shop" className={btnPrimary}>
                <ArrowLeft className="h-4 w-4" strokeWidth={2.6} />
                Back to shop
              </Link>
              <Link to="/" className={btnLight}>
                Go to home
              </Link>
            </>
          }
        />
      </section>
    );
  }

  if (loadError || !product) {
    return (
      <section className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't open this product."
          text={loadError || 'Please try again in a moment.'}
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

  const upgrades = product.upgrades || [];
  const upgradeCount = upgrades.length;
  const discount = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;
  const sellerName = product.seller?.shopName || product.seller?.name || 'UpNexa seller';

  return (
    <section className="pb-20 pt-7 sm:pb-24 sm:pt-9">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink/50"
        >
          <Link to="/" className="transition-colors hover:text-ink">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          <Link to="/shop" className="transition-colors hover:text-ink">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="transition-colors hover:text-ink"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          <span className="max-w-[12rem] truncate text-ink/80 sm:max-w-none">
            {product.title}
          </span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-hard">
              <div className="relative aspect-square overflow-hidden border-b border-ink/10 bg-paper-deep">
                <ProductImage
                  src={product.image?.url}
                  alt={product.title}
                  loading="eager"
                  className="h-full w-full"
                  iconClassName="h-12 w-12"
                />
                <span className="absolute left-4 top-4 max-w-[60%] truncate rounded-full border border-ink/10 bg-paper px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink">
                  {product.category}
                </span>
                <span className="absolute right-4 top-4 rounded-full border border-ink/10 bg-flame px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
                  +{upgradeCount} {upgradeCount === 1 ? 'upgrade' : 'upgrades'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-moss">
                    Started life as
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold tracking-[-0.02em]">
                    {product.baseProduct}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[11px] font-extrabold text-ink/65">
                  <Sparkles className="h-3.5 w-3.5 text-moss" strokeWidth={2.4} />
                  Upgraded on UpNexa
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-[1.5rem] border border-ink/10 bg-white p-5 shadow-hard-sm">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-moss font-display text-lg font-bold text-paper">
                  {initials(sellerName)}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                    Upgraded by
                  </p>
                  <p className="truncate font-display text-xl font-semibold tracking-[-0.02em]">
                    {sellerName}
                  </p>
                  <p className="truncate text-xs font-semibold text-ink/50">
                    {product.seller?.name ? `Run by ${product.seller.name}` : 'Independent UpNexa seller'}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2.5 border-t-2 border-dashed border-ink/10 pt-4 text-xs font-semibold leading-relaxed text-ink/60">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" strokeWidth={2.4} />
                Reviewed by the UpNexa admin before going live. Every upgrade is listed and
                explained by the seller.
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-moss">
              Upgraded from {product.baseProduct}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
              {product.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink/65">{product.tagline}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className="font-display text-4xl font-semibold leading-none tracking-[-0.03em]">
                {formatCurrency(product.price)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base font-bold text-ink/40 line-through">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                  <span className="rounded-full border border-ink/10 bg-butter px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 text-sm font-bold">
              {soldOut ? (
                <span className="inline-flex items-center gap-1.5 text-berry">
                  <span className="h-2 w-2 rounded-full bg-flame" />
                  Sold out right now
                </span>
              ) : lowStock ? (
                <span className="inline-flex items-center gap-1.5 text-berry">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-flame" />
                  Only {product.stock} left — order soon
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-moss">
                  <Check className="h-4 w-4" strokeWidth={3} />
                  In stock · {product.stock} available
                </span>
              )}
            </div>

            <div className="mt-7 rounded-[1.75rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                  What got better
                </h2>
                <span className="rounded-full border border-ink/10 bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                  {upgradeCount} {upgradeCount === 1 ? 'upgrade' : 'upgrades'}
                </span>
              </div>
              <ol className="mt-4 space-y-4">
                {upgrades.map((upgrade, index) => (
                  <li
                    key={`${upgrade.title}-${index}`}
                    className="flex gap-3.5 border-t-2 border-dashed border-ink/10 pt-4 first:border-t-0 first:pt-0"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-butter font-display text-sm font-bold text-ink shadow-hard-sm">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold leading-snug">{upgrade.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink/60">{upgrade.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-ink/45">
                The full story
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-ink/70">
                {product.description}
              </p>
            </div>

            {canBuy ? (
              <div className="mt-7 rounded-[1.75rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6">
                {soldOut ? (
                  <div className="rounded-2xl border border-dashed border-ink/15 bg-paper px-4 py-4 text-sm font-bold leading-relaxed text-ink/60">
                    This product is sold out right now. Check back soon or browse other upgrades
                    in the shop.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                          Quantity
                        </p>
                        <div className="mt-2">
                          <QuantityStepper
                            value={quantity}
                            onChange={setQuantity}
                            min={1}
                            max={Math.min(product.stock, 99)}
                            label={`Quantity for ${product.title}`}
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/45">
                          Subtotal
                        </p>
                        <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em]">
                          {formatCurrency(product.price * quantity)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(false)}
                        className={btnDark}
                      >
                        <ShoppingBag className="h-4 w-4" strokeWidth={2.5} />
                        Add to cart
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(true)}
                        className={btnPrimary}
                      >
                        Buy now
                        <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                      </button>
                    </div>

                    {!user && (
                      <p className="mt-3.5 text-center text-xs font-semibold leading-relaxed text-ink/50">
                        You can fill your cart as a visitor. You&apos;ll log in or create a free
                        customer account at checkout.
                      </p>
                    )}
                  </>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-dashed border-ink/10 pt-4 text-xs font-semibold text-ink/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-moss" strokeWidth={2.3} />
                    Free delivery over ₹999
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-moss" strokeWidth={2.3} />
                    Secure card checkout
                  </span>
                </div>
              </div>
            ) : (
              <div className="mt-7 rounded-[1.75rem] border border-ink/10 bg-butter p-5 shadow-hard-sm sm:p-6">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/60">
                  Ordering is for customers
                </p>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/75">
                  You&apos;re signed in as {user.role === 'admin' ? 'an admin' : 'a seller'}.
                  Only customer accounts can place orders. Log out and sign in with a customer
                  account to buy this upgrade.
                </p>
                <button
                  type="button"
                  onClick={handleLogoutForShopping}
                  className={`${btnDark} mt-4`}
                >
                  <LogOut className="h-4 w-4" strokeWidth={2.5} />
                  Log out to shop
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
