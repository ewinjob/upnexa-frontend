import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  ExternalLink,
  Search,
  X,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import StatusBadge from '../../components/ui/StatusBadge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import {
  btnLight,
  btnPrimary,
  btnSmallLight,
  btnSmallMoss,
} from '../../components/ui/buttonStyles.js';
import { Field, inputClass } from '../../components/ui/Field.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { adminService } from '../../services/admin.service.js';
import { formatCurrency, getErrorMessage } from '../../utils/format.js';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const EMPTY_COUNTS = { all: 0, pending: 0, approved: 0, rejected: 0 };

export default function AdminProducts() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') || 'all';
  const status = STATUS_TABS.some((tab) => tab.value === rawStatus) ? rawStatus : 'all';
  const q = searchParams.get('q') || '';

  const [searchInput, setSearchInput] = useState(q);
  const [products, setProducts] = useState([]);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [approvingId, setApprovingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [rejecting, setRejecting] = useState(false);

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
      .getProducts({
        ...(status !== 'all' ? { status } : {}),
        ...(q ? { search: q } : {}),
      })
      .then(({ data }) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setCounts({ ...EMPTY_COUNTS, ...(data.counts || {}) });
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load products right now.'));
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

  function applyProductUpdate(previous, updatedProduct) {
    if (status !== 'all' && updatedProduct.status !== status) {
      setProducts((current) => current.filter((item) => item._id !== updatedProduct._id));
    } else {
      setProducts((current) =>
        current.map((item) =>
          item._id === updatedProduct._id
            ? {
                ...item,
                status: updatedProduct.status,
                rejectionReason: updatedProduct.rejectionReason || '',
              }
            : item
        )
      );
    }

    setCounts((current) => {
      const next = { ...current };
      if (previous.status in next) {
        next[previous.status] = Math.max(0, next[previous.status] - 1);
      }
      if (updatedProduct.status in next) {
        next[updatedProduct.status] += 1;
      }
      return next;
    });
  }

  async function handleApprove(product) {
    setApprovingId(product._id);

    try {
      const { data } = await adminService.updateProductStatus(product._id, {
        status: 'approved',
      });
      applyProductUpdate(product, data.product);
      toast.success(data.message || 'Product approved and published to the shop.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not approve this product.'));
    } finally {
      setApprovingId(null);
    }
  }

  function openReject(product) {
    setRejectTarget(product);
    setRejectReason('');
    setRejectError('');
  }

  function closeReject() {
    if (rejecting) return;
    setRejectTarget(null);
    setRejectReason('');
    setRejectError('');
  }

  async function handleReject() {
    if (!rejectTarget) return;
    const reason = rejectReason.trim();

    if (reason.length < 3) {
      setRejectError('Give the seller a short reason (at least 3 characters).');
      return;
    }

    setRejecting(true);
    setRejectError('');

    try {
      const { data } = await adminService.updateProductStatus(rejectTarget._id, {
        status: 'rejected',
        rejectionReason: reason,
      });
      applyProductUpdate(rejectTarget, data.product);
      toast.success(data.message || 'Product rejected with feedback for the seller.');
      setRejectTarget(null);
      setRejectReason('');
    } catch (err) {
      const message = getErrorMessage(err, 'Could not reject this product.');
      setRejectError(message);
      toast.error(message);
    } finally {
      setRejecting(false);
    }
  }

  const hasActiveFilters = status !== 'all' || Boolean(q);
  const rejectSeller = rejectTarget?.seller;

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Product approvals"
        title="What goes live is up to you."
        text="Approve listings that look complete and honest, or send them back with a clear note so the seller knows exactly what to fix."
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
            placeholder="Search by title, base product or category…"
            aria-label="Search products"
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
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-paper text-ink' : 'bg-paper-deep text-ink/70'
                  }`}
                >
                  {counts[tab.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading products">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-48 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load products."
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
          Icon={ClipboardCheck}
          eyebrow={hasActiveFilters ? 'No matches' : 'Review queue'}
          title={hasActiveFilters ? 'Nothing matches this view.' : 'No products have been submitted yet.'}
          text={
            hasActiveFilters
              ? 'Try a different status tab or search term to find the listing you are looking for.'
              : 'When sellers submit new or edited listings, they land here for your review before appearing in the shop.'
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
        <div className="space-y-4">
          {products.map((product) => {
            const seller = product.seller;
            const sellerSuspended = seller?.status === 'suspended';
            const canApprove = product.status === 'pending' || product.status === 'rejected';
            const canReject = product.status === 'pending' || product.status === 'approved';
            const approving = approvingId === product._id;

            return (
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
                      {sellerSuspended && (
                        <span className="inline-flex items-center rounded-full border border-ink/10 bg-flame px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                          Seller suspended
                        </span>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-display text-xl font-semibold leading-tight tracking-[-0.02em]">
                      {product.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/55">{product.tagline}</p>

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
                    </div>

                    <p className="mt-2 text-xs font-semibold text-ink/50">
                      Base product:{' '}
                      <span className="font-bold text-ink/70">{product.baseProduct}</span>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink/55">
                      <span>
                        Seller:{' '}
                        <span className="font-extrabold text-ink/80">
                          {seller?.shopName || seller?.name || 'Unknown seller'}
                        </span>
                      </span>
                      {seller?.email && <span>{seller.email}</span>}
                    </div>

                    {sellerSuspended && (
                      <p className="mt-1.5 text-xs font-bold text-berry">
                        Hidden from the shop until the seller is reactivated.
                      </p>
                    )}

                    {product.status === 'rejected' && product.rejectionReason && (
                      <div className="mt-3 rounded-xl border border-ink/10 bg-flame/15 px-3.5 py-2.5 text-xs font-bold leading-relaxed">
                        <span className="font-extrabold">Sent back:</span>{' '}
                        {product.rejectionReason}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-stretch">
                    {canApprove && (
                      <button
                        type="button"
                        onClick={() => handleApprove(product)}
                        disabled={approving || rejecting}
                        className={btnSmallMoss}
                      >
                        {approving ? (
                          <Spinner className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                        {product.status === 'rejected' ? 'Approve again' : 'Approve'}
                      </button>
                    )}
                    {canReject && (
                      <button
                        type="button"
                        onClick={() => openReject(product)}
                        disabled={approving || rejecting}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={3} />
                        {product.status === 'approved' ? 'Unpublish' : 'Reject'}
                      </button>
                    )}
                    {product.status === 'approved' && product.slug && (
                      <Link to={`/product/${product.slug}`} className={btnSmallLight}>
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={2.4} />
                        View in shop
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        onClose={closeReject}
        dismissible={!rejecting}
        title={rejectTarget?.status === 'approved' ? 'Unpublish this listing?' : 'Reject this product?'}
        description={
          rejectTarget
            ? `Tell ${rejectSeller?.shopName || rejectSeller?.name || 'the seller'} what needs to change. They will see this note on their products page and can fix it and resubmit.`
            : ''
        }
        footer={
          <>
            <button type="button" className={btnLight} onClick={closeReject} disabled={rejecting}>
              Keep as is
            </button>
            <button
              type="button"
              className={btnPrimary}
              onClick={handleReject}
              disabled={rejecting || rejectReason.trim().length < 3}
            >
              {rejecting && <Spinner className="h-4 w-4" />}
              {rejectTarget?.status === 'approved' ? 'Unpublish & send note' : 'Reject product'}
            </button>
          </>
        }
      >
        {rejectTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white px-3.5 py-3">
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-paper-deep">
                <ProductImage
                  src={rejectTarget.image?.url}
                  alt={rejectTarget.title}
                  className="h-full w-full"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">{rejectTarget.title}</p>
                <p className="mt-0.5 text-xs font-semibold text-ink/50">
                  {formatCurrency(rejectTarget.price)} · {rejectTarget.upgrades?.length || 0}{' '}
                  upgrades
                </p>
              </div>
            </div>

            <Field
              label="Note for the seller"
              htmlFor="reject-reason"
              error={rejectError}
              hint={
                rejectError
                  ? undefined
                  : `${rejectReason.trim().length}/400 — be specific so they know exactly what to fix.`
              }
              required
            >
              <textarea
                id="reject-reason"
                rows={4}
                maxLength={400}
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value);
                  if (rejectError) setRejectError('');
                }}
                placeholder="e.g. The cover photo is blurry and the upgrades are too vague. Please add a clearer image and explain what each upgrade actually does."
                className={`${inputClass} resize-y leading-relaxed`}
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
