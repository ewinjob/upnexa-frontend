import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ExternalLink,
  Package,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary, btnSmallDark, btnSmallLight } from '../../components/ui/buttonStyles.js';
import { useToast } from '../../context/ToastContext.jsx';
import { sellerService } from '../../services/seller.service.js';
import { formatCurrency, getErrorMessage } from '../../utils/format.js';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'approved', label: 'Live' },
  { value: 'pending', label: 'In review' },
  { value: 'rejected', label: 'Needs changes' },
];

export default function SellerProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    sellerService
      .getProducts()
      .then(({ data }) => {
        if (!cancelled) setProducts(data.products || []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load your products right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const counts = {
    all: products.length,
    approved: products.filter((item) => item.status === 'approved').length,
    pending: products.filter((item) => item.status === 'pending').length,
    rejected: products.filter((item) => item.status === 'rejected').length,
  };

  const visible =
    tab === 'all' ? products : products.filter((item) => item.status === tab);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const { data } = await sellerService.deleteProduct(deleteTarget._id);
      setProducts((current) => current.filter((item) => item._id !== deleteTarget._id));
      toast.success(data.message || 'Product deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete this product.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="My products"
        title="Your catalogue, under control."
        text="Add upgraded products, see where each one stands in review, and edit anything that needs a second look."
        action={
          <Link to="/seller/products/new" className={btnPrimary}>
            <Plus className="h-4 w-4" strokeWidth={2.8} />
            Add a product
          </Link>
        }
      />

      {!loading && !error && products.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {TABS.map((item) => {
            const active = tab === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={`inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-extrabold transition-all duration-200 ${
                  active
                    ? 'bg-ink text-paper shadow-hard-sm'
                    : 'bg-white text-ink hover:-translate-y-0.5 hover:bg-paper'
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-paper text-ink' : 'bg-paper-deep text-ink/70'
                  }`}
                >
                  {counts[item.value]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading products">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load your products."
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
      ) : products.length === 0 ? (
        <EmptyState
          Icon={Package}
          eyebrow="Your catalogue"
          title="No products yet. Your first upgrade starts here."
          text="Take an everyday product, add the features it should have had, and list it. An admin reviews every new listing before it appears in the shop."
          action={
            <Link to="/seller/products/new" className={btnPrimary}>
              <Plus className="h-4 w-4" strokeWidth={2.8} />
              Add your first product
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          Icon={Package}
          eyebrow={TABS.find((item) => item.value === tab)?.label}
          title="Nothing here right now."
          text="No products match this filter. Switch back to see your whole catalogue."
          action={
            <button type="button" onClick={() => setTab('all')} className={btnLight}>
              Show all products
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((product) => (
            <article
              key={product._id}
              className="rounded-[2rem] border border-ink/10 bg-white p-4 shadow-hard-sm sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-paper-deep sm:w-36 md:w-44">
                  <ProductImage
                    src={product.image?.url}
                    alt={product.title}
                    className="h-full w-full"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={product.status} type="product" />
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/45">
                      {product.category}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em]">
                    {product.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink/55">
                    {product.tagline}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-ink/60">
                    <span>
                      {formatCurrency(product.price)}
                      {product.compareAtPrice > product.price && (
                        <span className="ml-1.5 font-semibold text-ink/35 line-through">
                          {formatCurrency(product.compareAtPrice)}
                        </span>
                      )}
                    </span>
                    <span>Stock: {product.stock}</span>
                    <span>{product.upgrades?.length || 0} upgrades</span>
                    <span className="text-ink/40">Base: {product.baseProduct}</span>
                  </div>

                  {product.status === 'rejected' && (
                    <div className="mt-3 rounded-xl border border-ink/10 bg-flame/15 px-3.5 py-2.5 text-xs font-bold leading-relaxed">
                      <span className="font-extrabold">Admin note: </span>
                      {product.rejectionReason || 'Please review and update this listing.'}
                    </div>
                  )}
                  {product.status === 'pending' && (
                    <p className="mt-3 text-xs font-semibold text-ink/50">
                      Waiting for admin review. Once approved it goes live in the shop.
                    </p>
                  )}
                  {product.status === 'approved' && (
                    <p className="mt-3 text-xs font-semibold text-moss">
                      Live in the shop. Editing it sends it back to review.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-stretch">
                  <Link to={`/seller/products/${product._id}/edit`} className={btnSmallDark}>
                    <Pencil className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Edit
                  </Link>
                  {product.status === 'approved' && (
                    <Link to={`/product/${product.slug}`} className={btnSmallLight}>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.4} />
                      View in shop
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(product)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this product?"
        description={`"${deleteTarget?.title || ''}" will be removed from your catalogue for good. Existing orders keep their saved details, but the listing can't be restored.`}
        confirmLabel="Delete product"
        cancelLabel="Keep it"
        tone="danger"
      />
    </div>
  );
}
