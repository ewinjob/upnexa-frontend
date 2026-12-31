import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ProductForm from '../../components/seller/ProductForm.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { sellerService } from '../../services/seller.service.js';
import { getErrorMessage } from '../../utils/format.js';

export default function SellerProductNew() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  async function handleSubmit(formData) {
    setLoading(true);
    setServerError('');

    try {
      const { data } = await sellerService.createProduct(formData);
      toast.success(data.message || 'Product submitted for admin approval.');
      navigate('/seller/products');
    } catch (err) {
      const message = getErrorMessage(err, 'Could not submit this product. Please try again.');
      setServerError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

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
        eyebrow="New listing"
        title="Add a product, then make it better."
        text="Start with an everyday item, then list the upgrades that make yours worth buying. Every new listing goes to admin review before it appears in the shop."
      />

      <div className="flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-mist p-4 text-sm font-semibold leading-relaxed text-ink/75 shadow-hard-sm sm:p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-moss" strokeWidth={2.3} />
        <p>
          <span className="font-extrabold text-ink">What happens next:</span> an admin checks your
          listing, and once approved it goes live in the shop. If something needs changing, the
          admin leaves a note and you can fix it here.
        </p>
      </div>

      <ProductForm
        onSubmit={handleSubmit}
        submitLabel="Submit for review"
        loading={loading}
        serverError={serverError}
        cancelTo="/seller/products"
      />
    </div>
  );
}
