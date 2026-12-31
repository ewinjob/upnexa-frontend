import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Banknote, Check, CreditCard, Lock, ShieldCheck, ShoppingBag } from 'lucide-react';
import ProductImage from '../../components/ui/ProductImage.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { Field, inputClass } from '../../components/ui/Field.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import PaymentStatusOverlay from '../../components/ui/PaymentStatusOverlay.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { orderService } from '../../services/order.service.js';
import { formatCurrency, getErrorMessage } from '../../utils/format.js';

const PHONE_PATTERN = /^[0-9+\-\s]{10,15}$/;
const PINCODE_PATTERN = /^\d{6}$/;

const CARD_BRANDS = [
  { brand: 'Visa', pattern: /^4/ },
  { brand: 'Mastercard', pattern: /^(5[1-5]|2[2-7])/ },
  { brand: 'Amex', pattern: /^3[47]/ },
  { brand: 'RuPay', pattern: /^(60|65|81|82|508)/ },
  { brand: 'Discover', pattern: /^6/ },
];

const ACCEPTED_BRANDS = ['Visa', 'Mastercard', 'Amex', 'RuPay'];

function detectCardBrand(digits) {
  if (!digits) return '';
  return CARD_BRANDS.find((entry) => entry.pattern.test(digits))?.brand || 'Card';
}

function luhnValid(digits) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let value = Number(digits[i]);
    if (double) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    double = !double;
  }
  return sum % 10 === 0;
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  if (/^3[47]/.test(digits)) {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(' ');
  }
  return (digits.match(/.{1,4}/g) || []).join(' ');
}

function formatExpiry(value) {
  let digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length === 1 && Number(digits) > 1) {
    digits = `0${digits}`;
  }
  return digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export default function Checkout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { items, count, itemsTotal, shippingFee, total, clearCart } = useCart();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentState, setPaymentState] = useState({ status: 'idle' });
  const [payMethod, setPayMethod] = useState('card');
  const [card, setCard] = useState({
    name: user?.name || '',
    number: '',
    expiry: '',
    cvc: '',
  });
  const [cardErrors, setCardErrors] = useState({});

  const cardDigits = card.number.replace(/\D/g, '');
  const cardBrand = detectCardBrand(cardDigits);

  function updateCard(field, value) {
    setCard((current) => ({ ...current, [field]: value }));
    if (cardErrors[field]) {
      setCardErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function selectPaymentMethod(method) {
    if (submitting) return;
    setPayMethod(method);
    setSubmitError('');
    setCardErrors({});
  }

  function validateCard() {
    const next = {};

    if (card.name.trim().length < 2) {
      next.name = 'Enter the name on your card.';
    }

    if (!/^\d{12,19}$/.test(cardDigits) || !luhnValid(cardDigits)) {
      next.number = 'Your card number is invalid.';
    }

    const expiryMatch = card.expiry.match(/^(\d{2})\/(\d{2})$/);
    if (!expiryMatch) {
      next.expiry = 'Use MM/YY.';
    } else {
      const month = Number(expiryMatch[1]);
      const year = 2000 + Number(expiryMatch[2]);
      if (month < 1 || month > 12) {
        next.expiry = 'Month must be 01–12.';
      } else if (new Date(year, month, 0, 23, 59, 59) < new Date()) {
        next.expiry = 'This card has expired.';
      }
    }

    if (!/^\d{3,4}$/.test(card.cvc)) {
      next.cvc = 'Enter the 3-digit security code.';
    }

    return next;
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function validate() {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the recipient’s full name.';
    if (!PHONE_PATTERN.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (10–15 digits).';
    }
    if (form.address.trim().length < 10) {
      next.address = 'Enter a complete street address (at least 10 characters).';
    }
    if (form.city.trim().length < 2) next.city = 'Enter your city.';
    if (form.state.trim().length < 2) next.state = 'Enter your state.';
    if (!PINCODE_PATTERN.test(form.pincode.trim())) {
      next.pincode = 'Enter a valid 6-digit pincode.';
    }
    return next;
  }

  function handleRetryPayment() {
    setPaymentState({ status: 'idle' });
    setSubmitting(false);
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setSubmitError('');

    const nextErrors = validate();
    const method = payMethod;
    const nextCardErrors = method === 'card' ? validateCard() : {};

    if (Object.keys(nextErrors).length > 0 || Object.keys(nextCardErrors).length > 0) {
      setErrors(nextErrors);
      setCardErrors(nextCardErrors);
      setSubmitError(
        Object.keys(nextErrors).length > 0
          ? 'Please fix the highlighted delivery details before placing the order.'
          : 'Please check the highlighted card details to complete the payment.'
      );
      return;
    }

    setErrors({});
    setCardErrors({});
    setSubmitting(true);
    setPaymentState({ status: 'processing', variant: method });

    const startedAt = Date.now();

    try {
      const { data } = await orderService.createOrder({
        shipping: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        payment:
          method === 'card'
            ? {
                method: 'card',
                cardName: card.name.trim(),
                cardNumber: cardDigits,
                expiry: card.expiry,
                cvc: card.cvc,
              }
            : { method: 'cod' },
      });

      const order = data.order;

      // Keep the processing state on screen long enough to read like a real gateway round-trip.
      const remaining = (method === 'card' ? 1200 : 800) - (Date.now() - startedAt);
      if (remaining > 0) {
        await new Promise((resolve) => setTimeout(resolve, remaining));
      }

      setPaymentState({ status: 'success', variant: method, orderNumber: order.orderNumber });
      await new Promise((resolve) => setTimeout(resolve, 2200));

      clearCart();
      navigate(`/order-confirmation/${order.orderNumber}`, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const message = getErrorMessage(err, 'We could not reach the payment gateway. Please try again.');

      if (method === 'card' && (status === 402 || status === 400)) {
        setPaymentState({ status: 'failed', variant: 'card', message });
      } else {
        setPaymentState({ status: 'idle' });
        setSubmitting(false);
        setSubmitError(message);
        toast.error(message);
      }
    }
  }

  if (items.length === 0) {
    return (
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
          <EmptyState
            Icon={ShoppingBag}
            eyebrow="Checkout"
            title="Nothing to check out yet."
            text="Your cart is empty. Add an upgraded product to the cart and come back here to place your order."
            action={
              <>
                <Link to="/shop" className={btnPrimary}>
                  Browse the shop
                </Link>
                <Link to="/account/orders" className={btnLight}>
                  View my orders
                </Link>
              </>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section className="pb-20 pt-10 sm:pb-24 sm:pt-14">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          Back to cart
        </Link>

        <div className="mt-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
            Almost there
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            Checkout, <span className="italic text-moss">upgraded.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-base">
            Where should we send your upgrades? Your order is confirmed instantly and the seller
            sees it right away.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start"
        >
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
                  1
                </span>
                <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                  Delivery details
                </h2>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="Recipient name" htmlFor="checkout-name" error={errors.name} required>
                  <input
                    id="checkout-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Full name"
                    className={inputClass}
                    required
                  />
                </Field>

                <Field
                  label="Phone number"
                  htmlFor="checkout-phone"
                  error={errors.phone}
                  hint={errors.phone ? undefined : 'For delivery updates.'}
                  required
                >
                  <input
                    id="checkout-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    placeholder="98765 43210"
                    className={inputClass}
                    required
                  />
                </Field>

                <Field
                  label="Street address"
                  htmlFor="checkout-address"
                  error={errors.address}
                  className="sm:col-span-2"
                  required
                >
                  <textarea
                    id="checkout-address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(event) => updateField('address', event.target.value)}
                    placeholder="House / flat number, street, area, landmark"
                    className={`${inputClass} resize-y`}
                    required
                  />
                </Field>

                <Field label="City" htmlFor="checkout-city" error={errors.city} required>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(event) => updateField('city', event.target.value)}
                    placeholder="e.g. Pune"
                    className={inputClass}
                    required
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 min-[520px]:grid-cols-2">
                  <Field label="State" htmlFor="checkout-state" error={errors.state} required>
                    <input
                      id="checkout-state"
                      name="state"
                      type="text"
                      autoComplete="address-level1"
                      value={form.state}
                      onChange={(event) => updateField('state', event.target.value)}
                      placeholder="e.g. Maharashtra"
                      className={inputClass}
                      required
                    />
                  </Field>

                  <Field label="Pincode" htmlFor="checkout-pincode" error={errors.pincode} required>
                    <input
                      id="checkout-pincode"
                      name="pincode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={6}
                      value={form.pincode}
                      onChange={(event) =>
                        updateField('pincode', event.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="6 digits"
                      className={inputClass}
                      required
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink text-xs font-extrabold text-paper">
                    2
                  </span>
                  <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                    Payment
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink/65">
                  <Lock className="h-3 w-3" strokeWidth={2.6} />
                  Secure checkout
                </span>
              </div>

              <div
                className="mt-5 grid gap-2.5 sm:grid-cols-2"
                role="radiogroup"
                aria-label="Payment method"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={payMethod === 'card'}
                  onClick={() => selectPaymentMethod('card')}
                  disabled={submitting}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 disabled:opacity-70 ${
                    payMethod === 'card'
                      ? 'border-moss bg-white shadow-hard-sm ring-2 ring-moss/20'
                      : 'border-ink/10 bg-white hover:border-moss/40 hover:shadow-hard-sm'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 ${
                      payMethod === 'card' ? 'bg-moss text-paper' : 'bg-paper text-ink'
                    }`}
                  >
                    <CreditCard className="h-5 w-5" strokeWidth={2.3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold">Card</span>
                    <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-ink/50">
                      Visa, Mastercard, Amex, RuPay
                    </span>
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      payMethod === 'card'
                        ? 'border-moss bg-moss text-paper'
                        : 'border-ink/20 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {payMethod === 'card' && <Check className="h-3 w-3" strokeWidth={3.6} />}
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={payMethod === 'cod'}
                  onClick={() => selectPaymentMethod('cod')}
                  disabled={submitting}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 disabled:opacity-70 ${
                    payMethod === 'cod'
                      ? 'border-moss bg-white shadow-hard-sm ring-2 ring-moss/20'
                      : 'border-ink/10 bg-white hover:border-moss/40 hover:shadow-hard-sm'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 ${
                      payMethod === 'cod' ? 'bg-moss text-paper' : 'bg-paper text-ink'
                    }`}
                  >
                    <Banknote className="h-5 w-5" strokeWidth={2.3} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold">Cash on Delivery</span>
                    <span className="mt-0.5 block text-[11px] font-semibold leading-snug text-ink/50">
                      Pay in cash when your order arrives
                    </span>
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      payMethod === 'cod'
                        ? 'border-moss bg-moss text-paper'
                        : 'border-ink/20 bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {payMethod === 'cod' && <Check className="h-3 w-3" strokeWidth={3.6} />}
                  </span>
                </button>
              </div>

              {payMethod === 'card' ? (
                <div className="mt-3 rounded-[1.5rem] border border-ink/10 bg-paper p-4 shadow-hard-sm sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/60">
                    <CreditCard className="h-4 w-4 text-moss" strokeWidth={2.4} />
                    Card details
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink/65">
                    <Lock className="h-3 w-3" strokeWidth={2.6} />
                    Encrypted
                  </span>
                </div>

                <div className="mt-4 grid gap-4">
                  <Field
                    label="Name on card"
                    htmlFor="checkout-card-name"
                    error={cardErrors.name}
                    required
                  >
                    <input
                      id="checkout-card-name"
                      type="text"
                      autoComplete="cc-name"
                      value={card.name}
                      onChange={(event) => updateCard('name', event.target.value)}
                      placeholder="Full name as printed on the card"
                      className={inputClass}
                      disabled={submitting}
                      required
                    />
                  </Field>

                  <Field
                    label="Card number"
                    htmlFor="checkout-card-number"
                    error={cardErrors.number}
                    required
                  >
                    <div className="relative">
                      <CreditCard
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
                        strokeWidth={2.3}
                        aria-hidden="true"
                      />
                      <input
                        id="checkout-card-number"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        value={card.number}
                        onChange={(event) =>
                          updateCard('number', formatCardNumber(event.target.value))
                        }
                        placeholder="1234 1234 1234 1234"
                        className={`${inputClass} pl-10 pr-24 tracking-wide`}
                        maxLength={23}
                        disabled={submitting}
                        required
                      />
                      {cardBrand && (
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-ink/10 bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink/70">
                          {cardBrand}
                        </span>
                      )}
                    </div>
                  </Field>

                  <div className="grid grid-cols-2 gap-4">
                    <Field
                      label="Expiry"
                      htmlFor="checkout-card-expiry"
                      error={cardErrors.expiry}
                      required
                    >
                      <input
                        id="checkout-card-expiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        value={card.expiry}
                        onChange={(event) => updateCard('expiry', formatExpiry(event.target.value))}
                        placeholder="MM/YY"
                        className={inputClass}
                        maxLength={5}
                        disabled={submitting}
                        required
                      />
                    </Field>

                    <Field
                      label="CVC"
                      htmlFor="checkout-card-cvc"
                      error={cardErrors.cvc}
                      hint={cardErrors.cvc ? undefined : '3 digits on the back of the card.'}
                      required
                    >
                      <input
                        id="checkout-card-cvc"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        value={card.cvc}
                        onChange={(event) =>
                          updateCard('cvc', event.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="123"
                        className={inputClass}
                        maxLength={4}
                        disabled={submitting}
                        required
                      />
                    </Field>
                  </div>
                </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-ink/10 pt-4">
                    <p className="text-[11px] font-semibold text-ink/50">Accepted cards</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ACCEPTED_BRANDS.map((brand) => (
                        <span
                          key={brand}
                          className="rounded-md border border-ink/10 bg-white px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink/70"
                        >
                          {brand}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-[1.5rem] border border-ink/10 bg-paper p-4 shadow-hard-sm sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-flame text-ink shadow-hard-sm">
                      <Banknote className="h-5 w-5" strokeWidth={2.3} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold">
                        Pay {formatCurrency(total)} in cash on delivery
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-ink/55 sm:text-sm">
                        No card needed and nothing to pay now. Keep exact change ready — the
                        delivery partner collects the amount when your order reaches your door.
                      </p>
                    </div>
                  </div>
                  <ul className="mt-4 grid gap-2 border-t border-ink/10 pt-4 text-[11px] font-semibold text-ink/60 sm:grid-cols-2">
                    <li className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={3} />
                      Inspect your package before paying
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={3} />
                      Order confirmed instantly and stock reserved
                    </li>
                  </ul>
                </div>
              )}

              <p className="mt-3 flex items-start gap-2 px-1 text-[11px] font-semibold leading-relaxed text-ink/50">
                {payMethod === 'card' ? (
                  <>
                    <ShieldCheck
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss"
                      strokeWidth={2.4}
                    />
                    Your card details are encrypted and never stored on our servers.
                  </>
                ) : (
                  <>
                    <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={2.4} />
                    Pay the full amount in cash when your order is delivered.
                  </>
                )}
              </p>
            </div>
          </div>

          <aside className="rounded-[2rem] border border-ink/10 bg-white p-6 shadow-hard lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                Order summary
              </h2>
              <Link
                to="/cart"
                className="text-xs font-extrabold text-ink/60 underline decoration-2 underline-offset-2 transition-colors hover:text-ink"
              >
                Edit cart
              </Link>
            </div>

            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3">
                  <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-paper-deep">
                    <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                    <span className="absolute bottom-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-tl-lg border-l-2 border-t border-ink/10 bg-ink px-1 text-[10px] font-extrabold text-paper">
                      {item.quantity}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold">{item.title}</p>
                    <p className="text-xs font-semibold text-ink/50">
                      {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-extrabold">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t-2 border-dashed border-ink/10 pt-4 text-sm font-semibold">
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

            <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-ink/10 pt-4">
              <span className="text-sm font-extrabold uppercase tracking-[0.12em] text-ink/60">
                Total
              </span>
              <span className="font-display text-3xl font-semibold tracking-[-0.03em]">
                {formatCurrency(total)}
              </span>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-ink/10 bg-flame/15 px-4 py-3 text-sm font-bold leading-relaxed text-ink"
              >
                {submitError}{' '}
                <Link
                  to="/cart"
                  className="underline decoration-2 underline-offset-2 hover:text-moss"
                >
                  Review cart
                </Link>
              </div>
            )}

            <button type="submit" disabled={submitting} className={`${btnPrimary} mt-5 w-full py-3.5`}>
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4" />
                  {payMethod === 'card' ? 'Processing…' : 'Placing order…'}
                </>
              ) : (
                <>
                  {payMethod === 'card' ? (
                    <Lock className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Banknote className="h-4 w-4" strokeWidth={2.5} />
                  )}
                  {payMethod === 'card'
                    ? `Pay ${formatCurrency(total)}`
                    : `Place order · ${formatCurrency(total)}`}
                </>
              )}
            </button>

            <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11px] font-semibold leading-relaxed text-ink/45">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" strokeWidth={2.4} />
              {payMethod === 'card'
                ? 'Payments are encrypted and secure. Prices and stock are confirmed the moment you pay.'
                : 'Pay in cash when your order arrives. Prices and stock are confirmed the moment you order.'}
            </p>
          </aside>
        </form>
      </div>

      <PaymentStatusOverlay
        status={paymentState.status}
        variant={paymentState.variant}
        amount={formatCurrency(total)}
        orderNumber={paymentState.orderNumber}
        message={paymentState.message}
        onRetry={handleRetryPayment}
      />
    </section>
  );
}
