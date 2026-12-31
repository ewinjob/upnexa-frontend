import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Plus, ShieldAlert, Trash2, Upload, X } from 'lucide-react';
import { Field, Select, inputClass } from '../ui/Field.jsx';
import { Spinner } from '../ui/Spinner.jsx';
import { btnLight, btnPrimary } from '../ui/buttonStyles.js';
import { CATEGORIES } from '../../constants/catalog.js';
import { resolveAssetUrl } from '../../services/api.js';
import { discountPercent } from '../../utils/format.js';

const MAX_UPGRADES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function emptyUpgrade() {
  return { title: '', detail: '' };
}

export default function ProductForm({
  initial,
  onSubmit,
  submitLabel = 'Submit for review',
  loading = false,
  serverError = '',
  cancelTo = '/seller/products',
}) {
  const source = initial || {};
  const existingImage = source.imageUrl || '';

  const [form, setForm] = useState({
    title: source.title || '',
    tagline: source.tagline || '',
    category: source.category || CATEGORIES[0],
    baseProduct: source.baseProduct || '',
    description: source.description || '',
    price: source.price != null ? String(source.price) : '',
    compareAtPrice: source.compareAtPrice != null ? String(source.compareAtPrice) : '',
    stock: source.stock != null ? String(source.stock) : '',
  });
  const [upgrades, setUpgrades] = useState(
    Array.isArray(source.upgrades) && source.upgrades.length > 0
      ? source.upgrades.map((item) => ({
          title: item.title || '',
          detail: item.detail || '',
        }))
      : [emptyUpgrade()]
  );
  const [errors, setErrors] = useState({});
  const [upgradeErrors, setUpgradeErrors] = useState({});
  const [file, setFile] = useState(null);
  const [objectUrl, setObjectUrl] = useState('');
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const previewSrc = objectUrl || (existingImage ? resolveAssetUrl(existingImage) : '');
  const hasErrors =
    Object.keys(errors).some((key) => Boolean(errors[key])) ||
    Object.values(upgradeErrors).some(
      (row) => row && (row.title || row.detail)
    );

  const priceValue = Number(form.price);
  const compareValue = Number(form.compareAtPrice);
  const savings =
    form.compareAtPrice.trim() !== '' && Number.isFinite(priceValue) && Number.isFinite(compareValue)
      ? discountPercent(priceValue, compareValue)
      : 0;

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function clearUpgradeError(index, field) {
    setUpgradeErrors((current) => {
      if (!current[index]?.[field]) return current;
      return { ...current, [index]: { ...current[index], [field]: undefined } };
    });
    if (errors.upgrades) {
      setErrors((current) => ({ ...current, upgrades: undefined }));
    }
  }

  function updateUpgrade(index, field, value) {
    setUpgrades((rows) =>
      rows.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row))
    );
    clearUpgradeError(index, field);
  }

  function addUpgrade() {
    if (upgrades.length >= MAX_UPGRADES) return;
    setUpgrades((rows) => [...rows, emptyUpgrade()]);
    if (errors.upgrades) {
      setErrors((current) => ({ ...current, upgrades: undefined }));
    }
  }

  function removeUpgrade(index) {
    if (upgrades.length <= 1) return;
    setUpgrades((rows) => rows.filter((_, rowIndex) => rowIndex !== index));
    setUpgradeErrors({});
    if (errors.upgrades) {
      setErrors((current) => ({ ...current, upgrades: undefined }));
    }
  }

  function handleFileChange(event) {
    const nextFile = event.target.files?.[0] || null;
    if (!nextFile) return;

    if (!ALLOWED_IMAGE_TYPES.includes(nextFile.type)) {
      setErrors((current) => ({
        ...current,
        image: 'Please choose a JPG, PNG or WebP image.',
      }));
      event.target.value = '';
      return;
    }

    if (nextFile.size > MAX_IMAGE_BYTES) {
      setErrors((current) => ({ ...current, image: 'Image must be 5 MB or smaller.' }));
      event.target.value = '';
      return;
    }

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setFile(nextFile);
    setObjectUrl(URL.createObjectURL(nextFile));
    setErrors((current) => ({ ...current, image: undefined }));
  }

  function clearSelectedFile() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl('');
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function validate() {
    const nextErrors = {};
    const nextUpgradeErrors = {};
    const cleanedUpgrades = [];

    const title = form.title.trim();
    if (title.length < 3) {
      nextErrors.title = 'Give your product a title of at least 3 characters.';
    }

    const tagline = form.tagline.trim();
    if (tagline.length < 8) {
      nextErrors.tagline = 'Write a short tagline (at least 8 characters).';
    }

    if (!CATEGORIES.includes(form.category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    const baseProduct = form.baseProduct.trim();
    if (baseProduct.length < 3) {
      nextErrors.baseProduct = 'Tell customers what the base product was.';
    }

    const description = form.description.trim();
    if (description.length < 20) {
      nextErrors.description = 'Describe the product in at least 20 characters.';
    }

    if (form.price.trim() === '' || !Number.isFinite(priceValue) || priceValue < 1) {
      nextErrors.price = 'Enter a selling price of at least ₹1.';
    }

    const compareRaw = form.compareAtPrice.trim();
    if (compareRaw !== '') {
      if (!Number.isFinite(compareValue) || compareValue < 0) {
        nextErrors.compareAtPrice = 'Enter a valid amount, or leave it empty.';
      } else if (compareValue > 0 && Number.isFinite(priceValue) && compareValue <= priceValue) {
        nextErrors.compareAtPrice = 'Compare-at price must be higher than your selling price.';
      }
    }

    const stockRaw = form.stock.trim();
    const stockValue = Number(stockRaw);
    if (stockRaw === '' || !Number.isInteger(stockValue) || stockValue < 0) {
      nextErrors.stock = 'Enter stock as a whole number (0 or more).';
    } else if (stockValue > 100000) {
      nextErrors.stock = 'Stock cannot be more than 100000.';
    }

    upgrades.forEach((row, index) => {
      const upgradeTitle = row.title.trim();
      const upgradeDetail = row.detail.trim();
      if (!upgradeTitle && !upgradeDetail) return;

      const rowErrors = {};
      if (!upgradeTitle) {
        rowErrors.title = 'Add a short title for this upgrade.';
      }
      if (!upgradeDetail) {
        rowErrors.detail = 'Explain what this upgrade does for the buyer.';
      }

      if (Object.keys(rowErrors).length > 0) {
        nextUpgradeErrors[index] = rowErrors;
      } else {
        cleanedUpgrades.push({ title: upgradeTitle, detail: upgradeDetail });
      }
    });

    if (Object.keys(nextUpgradeErrors).length > 0) {
      nextErrors.upgrades = 'Finish the highlighted upgrades — each one needs a title and a short explanation.';
    } else if (cleanedUpgrades.length === 0) {
      nextErrors.upgrades = 'Add at least one upgrade — the feature that makes your version better.';
    }

    if (!file && !existingImage) {
      nextErrors.image = 'Upload a cover image for your product.';
    }

    return { nextErrors, nextUpgradeErrors, cleanedUpgrades };
  }

  function handleSubmit(event) {
    event.preventDefault();

    const { nextErrors, nextUpgradeErrors, cleanedUpgrades } = validate();
    const hasValidationErrors =
      Object.keys(nextErrors).length > 0 || Object.keys(nextUpgradeErrors).length > 0;

    setErrors(nextErrors);
    setUpgradeErrors(nextUpgradeErrors);

    if (hasValidationErrors) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title.trim());
    formData.append('tagline', form.tagline.trim());
    formData.append('description', form.description.trim());
    formData.append('category', form.category);
    formData.append('baseProduct', form.baseProduct.trim());
    formData.append('upgrades', JSON.stringify(cleanedUpgrades));
    formData.append('price', String(Number(form.price)));
    formData.append('stock', String(Number(form.stock)));

    if (form.compareAtPrice.trim() !== '') {
      formData.append('compareAtPrice', String(Number(form.compareAtPrice)));
    }

    if (file) {
      formData.append('image', file);
    }

    onSubmit(formData);
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="scroll-mt-24 space-y-6">
      {hasErrors && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-flame/20 px-4 py-3.5 shadow-hard-sm sm:px-5"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2.3} />
          <div>
            <p className="text-sm font-extrabold">Almost there — a few fields need attention.</p>
            <p className="mt-0.5 text-xs font-semibold leading-relaxed text-ink/65">
              Check the highlighted fields below. Everything you typed stays on this page.
            </p>
          </div>
        </div>
      )}

      <section className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
            1
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">The basics</h2>
            <p className="text-xs font-semibold text-ink/50">
              How the product shows up in the shop and search.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field
            label="Product title"
            htmlFor="product-title"
            error={errors.title}
            hint={errors.title ? undefined : 'The upgraded name customers will see.'}
            className="sm:col-span-2"
            required
          >
            <input
              id="product-title"
              name="title"
              type="text"
              maxLength={100}
              value={form.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="e.g. Cable Nest 360 — Weighted Desk Organiser"
              className={inputClass}
            />
          </Field>

          <Field
            label="Tagline"
            htmlFor="product-tagline"
            error={errors.tagline}
            hint={errors.tagline ? undefined : 'One line that sells the difference. Shown on product cards.'}
            className="sm:col-span-2"
            required
          >
            <input
              id="product-tagline"
              name="tagline"
              type="text"
              maxLength={160}
              value={form.tagline}
              onChange={(event) => updateField('tagline', event.target.value)}
              placeholder="e.g. Weighted base that never slides, with six smart slots."
              className={inputClass}
            />
          </Field>

          <Field label="Category" htmlFor="product-category" error={errors.category} required>
            <Select
              id="product-category"
              name="category"
              value={form.category}
              onChange={(event) => updateField('category', event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Base product"
            htmlFor="product-base"
            error={errors.baseProduct}
            hint={errors.baseProduct ? undefined : 'What did this start life as? Shown as “Upgraded from …”.'}
            required
          >
            <input
              id="product-base"
              name="baseProduct"
              type="text"
              maxLength={120}
              value={form.baseProduct}
              onChange={(event) => updateField('baseProduct', event.target.value)}
              placeholder="e.g. Basic plastic cable box"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
              2
            </span>
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                What got better
              </h2>
              <p className="text-xs font-semibold text-ink/50">
                Real changes only — each one gets a numbered spot on the product page.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-ink/10 bg-butter px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em]">
            {upgrades.length} / {MAX_UPGRADES} upgrades
          </span>
        </div>

        <div className="mt-5 space-y-4">
          {upgrades.map((row, index) => (
            <div
              key={index}
              className="rounded-[1.5rem] border border-ink/10 bg-paper p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-ink/10 bg-flame text-[11px] font-extrabold text-ink">
                    {index + 1}
                  </span>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink/60">
                    Upgrade {String(index + 1).padStart(2, '0')}
                  </p>
                </div>
                {upgrades.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeUpgrade(index)}
                    className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-extrabold transition-colors hover:border-berry/40 hover:bg-berry hover:text-paper"
                    aria-label={`Remove upgrade ${index + 1}`}
                  >
                    <X className="h-3 w-3" strokeWidth={3} />
                    Remove
                  </button>
                )}
              </div>

              <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
                <Field
                  label="Upgrade title"
                  htmlFor={`upgrade-title-${index}`}
                  error={upgradeErrors[index]?.title}
                  required
                >
                  <input
                    id={`upgrade-title-${index}`}
                    type="text"
                    maxLength={80}
                    value={row.title}
                    onChange={(event) => updateUpgrade(index, 'title', event.target.value)}
                    placeholder="e.g. Weighted non-slip base"
                    className={inputClass}
                  />
                </Field>

                <Field
                  label="What it does"
                  htmlFor={`upgrade-detail-${index}`}
                  error={upgradeErrors[index]?.detail}
                  required
                >
                  <textarea
                    id={`upgrade-detail-${index}`}
                    rows={2}
                    maxLength={240}
                    value={row.detail}
                    onChange={(event) => updateUpgrade(index, 'detail', event.target.value)}
                    placeholder="One sentence on why it matters to the buyer."
                    className={`${inputClass} resize-none leading-relaxed`}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>

        {errors.upgrades && (
          <p className="mt-3 text-xs font-bold text-berry" role="alert">
            {errors.upgrades}
          </p>
        )}

        {upgrades.length < MAX_UPGRADES && (
          <button
            type="button"
            onClick={addUpgrade}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-ink/25 bg-white px-4 py-3 text-sm font-extrabold text-ink/70 transition-colors hover:border-moss/50 hover:bg-butter/40 hover:text-ink"
          >
            <Plus className="h-4 w-4" strokeWidth={2.8} />
            Add another upgrade
          </button>
        )}
      </section>

      <section className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
            3
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">The story</h2>
            <p className="text-xs font-semibold text-ink/50">
              Who it is for, what you changed, and why it is worth it.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Field
            label="Description"
            htmlFor="product-description"
            error={errors.description}
            hint={
              errors.description
                ? undefined
                : `${form.description.trim().length} characters — at least 20 needed.`
            }
            required
          >
            <textarea
              id="product-description"
              name="description"
              rows={6}
              maxLength={2000}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Start with the everyday problem, then explain how your upgraded version fixes it. Mention materials, sizing or anything a buyer should know."
              className={`${inputClass} resize-y leading-relaxed`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
            4
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
              Price &amp; stock
            </h2>
            <p className="text-xs font-semibold text-ink/50">
              All amounts in Indian Rupees (₹). Stock drops as orders come in.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Field label="Selling price (₹)" htmlFor="product-price" error={errors.price} required>
            <input
              id="product-price"
              name="price"
              type="number"
              inputMode="decimal"
              min="1"
              step="1"
              value={form.price}
              onChange={(event) => updateField('price', event.target.value)}
              placeholder="499"
              className={inputClass}
            />
          </Field>

          <Field
            label="Compare-at price (₹)"
            htmlFor="product-compare"
            error={errors.compareAtPrice}
            hint={
              errors.compareAtPrice
                ? undefined
                : savings > 0
                  ? `Shows as ${savings}% off on the product page.`
                  : 'Optional. Leave empty for no strike-through price.'
            }
          >
            <input
              id="product-compare"
              name="compareAtPrice"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              value={form.compareAtPrice}
              onChange={(event) => updateField('compareAtPrice', event.target.value)}
              placeholder="Optional"
              className={inputClass}
            />
          </Field>

          <Field label="Stock" htmlFor="product-stock" error={errors.stock} required>
            <input
              id="product-stock"
              name="stock"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={form.stock}
              onChange={(event) => updateField('stock', event.target.value)}
              placeholder="25"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
            5
          </span>
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
              Cover image <span className="text-moss">*</span>
            </h2>
            <p className="text-xs font-semibold text-ink/50">
              One clear photo of the upgraded product. It is the first thing shoppers see.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-[220px_1fr] sm:items-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-ink/10 bg-paper-deep shadow-hard-sm">
            {previewSrc ? (
              <img src={previewSrc} alt="Cover preview" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-ink/40">
                <ImagePlus className="h-8 w-8" strokeWidth={1.8} />
                <p className="text-xs font-bold">No image yet</p>
              </div>
            )}
          </div>

          <div>
            <input
              ref={fileInputRef}
              id="product-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="product-image" className={`${btnLight} cursor-pointer`}>
                <Upload className="h-4 w-4" strokeWidth={2.4} />
                {file || existingImage ? 'Choose a different image' : 'Choose an image'}
              </label>
              {file && (
                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} />
                  Remove new image
                </button>
              )}
            </div>

            <p className="mt-3 text-xs font-medium leading-relaxed text-ink/45">
              JPG, PNG or WebP · up to 5 MB · one cover image. Good light and a plain background
              make the upgrade easier to see.
            </p>

            {file && (
              <p className="mt-2 text-xs font-bold text-moss">
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}

            {!file && existingImage && (
              <p className="mt-2 text-xs font-bold text-ink/55">
                Current image will be kept unless you choose a new one.
              </p>
            )}

            {errors.image && (
              <p className="mt-2 text-xs font-bold text-berry" role="alert">
                {errors.image}
              </p>
            )}
          </div>
        </div>
      </section>

      {serverError && (
        <div
          role="alert"
          className="rounded-2xl border border-ink/10 bg-flame/15 px-4 py-3 text-sm font-bold leading-relaxed"
        >
          {serverError}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 border-t-2 border-dashed border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Link to={cancelTo} className={btnLight}>
          Cancel
        </Link>
        <button type="submit" disabled={loading} className={btnPrimary}>
          {loading && <Spinner className="h-4 w-4" />}
          {loading ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
