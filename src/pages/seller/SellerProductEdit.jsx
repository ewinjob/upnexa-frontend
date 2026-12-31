import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Clock, PencilLine, SearchX } from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductForm from '../../components/seller/ProductForm.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { PageLoader } from '../../components/ui/Spinner.jsx';
import { btnPrimary } from '../../components/ui/buttonStyles.js';
import { useToast } from '../../context/ToastContext.jsx';
import { sellerService } from '../../services/seller.service.js';
import { getErrorMessage } from '../../utils/format.js';

export default function SellerProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setError('');

    sellerService
      .getProduct(id)
      .then(({ data }) => {
        if (!cancelled) setProduct(data.product);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(getErrorMessage(err, 'Could not load this product right now.'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  async function handleSubmit(formData) {
    setSaving(true);
    setServerError('');

    try {
      const { data } = await sellerService.updateProduct(id, formData);
      toast.success(data.message || 'Product updated and sent for approval again.');
      navigate('/seller/products');
    } catch (err) {
      const message = getErrorMessage(err, 'Could not save your changes. Please try again.');
      setServerError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <PageLoader label="Loading your product…" />;
  }

  if (notFound) {
    return (
      <EmptyState
        Icon={SearchX}
        eyebrow="Not found"
        title="We couldn't find that product."
        text="It may have been deleted, or it belongs to a different seller account."
        action={
          <Link to="/seller/products" className={btnPrimary}>
            Back to my products
          </Link>
        }
      />
    );
  }

  if (error || !product) {
    return (
      <EmptyState
        Icon={AlertTriangle}
        eyebrow="Connection hiccup"
        title="We couldn't load this product."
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
    );
  }

  const initial = {
    title: product.title,
    tagline: product.tagline,
    category: product.category,
    baseProduct: product.baseProduct,
    upgrades: product.upgrades,
    description: product.description,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? '',
    stock: product.stock,
    imageUrl: product.image?.url || '',
  };

  return (
    <div className="space-y-8">
      <Link
        to="/seller/products"
        className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        Back to my products
      </Link>

      <PageHeading
        eyebrow="Edit listing"
        title="Make it better, then resend it."
        text="Tweak the details, upgrades, pricing or cover image. Saving sends this product back to admin review, even if it was already approved."
      />

      {product.status === 'rejected' && (
        <div className="flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-flame/20 p-4 shadow-hard-sm sm:p-5">
          <PencilLine className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.3} />
          <div>
            <p className="text-sm font-extrabold">Admin asked for changes</p>
            <p className="mt-1 text-sm font-semibold leading-relaxed text-ink/70">
              {product.rejectionReason || 'Please review the listing details and resubmit.'}
            </p>
          </div>
        </div>
      )}

      {product.status === 'approved' && (
        <div className="flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-butter p-4 shadow-hard-sm sm:p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.3} />
          <p className="text-sm font-semibold leading-relaxed text-ink/80">
            <span className="font-extrabold text-ink">This listing is live right now.</span> When
            you save changes it pauses and goes back into the review queue until an admin approves
            it again.
          </p>
        </div>
      )}

      {product.status === 'pending' && (
        <div className="flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-mist p-4 shadow-hard-sm sm:p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-moss" strokeWidth={2.3} />
          <p className="text-sm font-semibold leading-relaxed text-ink/75">
            <span className="font-extrabold text-ink">Currently in review.</span> Saving your
            changes updates the listing and keeps it in the review queue.
          </p>
        </div>
      )}

      <ProductForm
        key={product._id}
        initial={initial}
        onSubmit={handleSubmit}
        submitLabel="Save & resend for review"
        loading={saving}
        serverError={serverError}
        cancelTo="/seller/products"
      />
    </div>
  );
}
