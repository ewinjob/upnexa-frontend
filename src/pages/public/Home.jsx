import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BatteryCharging,
  Cable,
  Check,
  Droplets,
  PackageCheck,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from '../../components/ui/ProductCard.jsx';
import ProductImage from '../../components/ui/ProductImage.jsx';
import { CATALOG_CATEGORIES } from '../../constants/catalog.js';
import { productService } from '../../services/product.service.js';
import { formatCurrency } from '../../utils/format.js';

const stats = [
  {
    value: '01',
    title: 'One ordinary product',
    detail: 'Every listing starts with something people already understand.',
  },
  {
    value: '02+',
    title: 'Useful upgrades',
    detail: 'Practical improvements, explained one by one — no vague buzzwords.',
  },
  {
    value: '01',
    title: 'Free account to order',
    detail: 'Anyone can browse and fill a cart. A quick customer sign-up places the order.',
  },
];

const steps = [
  {
    number: '01',
    kicker: 'Find the base',
    title: 'Start with the plain thing',
    text: 'A seller picks an everyday product people already know — a tote, a desk mat, a lunch box.',
    Icon: Search,
    surface: 'bg-white text-ink',
    iconBox: 'border-ink/10 bg-paper text-ink',
    chip: 'bg-ink/5 text-ink/60',
    numberColor: 'text-ink',
  },
  {
    number: '02',
    kicker: 'Add the thinking',
    title: 'Engineer the upgrade',
    text: 'They add features that solve a real annoyance, then explain each improvement clearly.',
    Icon: SlidersHorizontal,
    surface: 'bg-moss text-paper',
    iconBox: 'border-paper/20 bg-flame text-ink',
    chip: 'bg-paper/10 text-paper/75',
    numberColor: 'text-paper',
  },
  {
    number: '03',
    kicker: 'Review & launch',
    title: 'Approve it. Then shop.',
    text: 'An admin checks the listing before it goes live. Approved upgrades reach the shop, ready for customers to order.',
    Icon: PackageCheck,
    surface: 'bg-flame text-ink',
    iconBox: 'border-ink/10 bg-ink text-paper',
    chip: 'bg-ink/10 text-ink/70',
    numberColor: 'text-ink',
  },
];

const marqueeItems = [
  'Everyday things',
  'Upgraded',
  'Real features',
  'Reviewed listings',
  'Secure checkout',
];

const ordinaryFeatures = [
  'One open compartment',
  'Thin cotton body',
  'No laptop protection',
];

const upgradedFeatures = [
  'Padded 14-inch laptop sleeve',
  'Magnetic cable pocket',
  'Water-repellent canvas',
];

const sellerPoints = [
  'One clean listing with every upgrade explained',
  'Simple add, edit and delete controls',
  'A sales view with orders, units and revenue',
];

function Marquee() {
  return (
    <div className="overflow-hidden border-y border-ink/10 bg-ink py-4 text-paper">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center"
          >
            {marqueeItems.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="flex items-center gap-6 px-6 font-display text-2xl font-semibold uppercase tracking-[-0.02em] sm:text-3xl"
              >
                {item}
                <Sparkles className="h-5 w-5 shrink-0 text-flame" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ConceptCard() {
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    let cancelled = false;

    productService
      .getProducts({ limit: 1, sort: 'newest' })
      .then(({ data }) => {
        if (!cancelled) setLatest(data.products?.[0] || null);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const latestUpgrades = latest?.upgrades?.length || 0;
  const sellerName = latest?.seller?.shopName || latest?.seller?.name || 'UpNexa seller';
  const badgeUpgrades = latest ? latestUpgrades : 3;

  return (
    <div className="relative mx-auto w-full max-w-[25rem] px-4 pb-20 pt-12 sm:px-7 sm:pb-24 sm:pt-14 lg:px-2">
      <div
        aria-hidden="true"
        className="absolute inset-x-10 bottom-28 top-20 rotate-3 rounded-[2.5rem] border border-ink/10 bg-flame shadow-hard-sm"
      />

      {latest ? (
        <Link
          to={`/product/${latest.slug}`}
          className="group relative z-10 mx-auto block max-w-[21rem] rotate-[-2deg] rounded-[2rem] border border-ink/10 bg-white p-3 shadow-hard transition-transform duration-500 hover:rotate-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-moss/40"
        >
          <div
            className="rounded-[1.5rem] border border-ink/10 bg-moss p-4 text-paper"
            style={{
              backgroundImage:
                'radial-gradient(circle at 15% 15%, rgba(241,242,251,0.22) 0, transparent 38%), radial-gradient(circle at 88% 84%, rgba(201,242,77,0.45) 0, transparent 42%)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="max-w-[60%] truncate rounded-full border border-paper/25 bg-paper/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-paper/90">
                {latest.category}
              </span>
              {latestUpgrades > 0 && (
                <span className="rounded-full border border-ink/10 bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink">
                  +{latestUpgrades} {latestUpgrades === 1 ? 'upgrade' : 'upgrades'}
                </span>
              )}
            </div>

            <div className="relative mt-4 overflow-hidden rounded-[1.4rem] border border-paper/20 bg-paper shadow-hard-sm">
              <div className="aspect-[4/3] w-full">
                <ProductImage
                  src={latest.image?.url}
                  alt={latest.title}
                  loading="eager"
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <span className="absolute bottom-2.5 left-2.5 max-w-[75%] truncate rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold text-paper">
                Fresh from {sellerName}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3 border-t border-paper/15 pt-4">
              <div className="min-w-0">
                <p className="line-clamp-2 font-display text-2xl font-semibold leading-[1.05]">
                  {latest.title}
                </p>
                <p className="mt-1.5 truncate text-xs text-paper/60">
                  Started as {latest.baseProduct}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] uppercase tracking-wider text-paper/50">
                  Latest listing
                </p>
                <p className="font-display text-xl font-semibold">
                  {formatCurrency(latest.price)}
                </p>
              </div>
            </div>
          </div>
        </Link>
      ) : (
        <div className="relative z-10 mx-auto max-w-[21rem] rotate-[-2deg] rounded-[2rem] border border-ink/10 bg-white p-3 shadow-hard transition-transform duration-500 hover:rotate-0">
          <div
            className="rounded-[1.5rem] border border-ink/10 bg-moss p-4 text-paper"
            style={{
              backgroundImage:
                'radial-gradient(circle at 15% 15%, rgba(241,242,251,0.22) 0, transparent 38%), radial-gradient(circle at 88% 84%, rgba(201,242,77,0.45) 0, transparent 42%)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full border border-paper/25 bg-paper/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-paper/90">
                Before · plain pouch
              </span>
              <span className="rounded-full border border-ink/10 bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink">
                +3 upgrades
              </span>
            </div>

            <div className="relative flex h-64 items-center justify-center sm:h-72">
              <div
                aria-hidden="true"
                className="absolute h-40 w-40 rounded-full border border-paper/20"
              />
              <div
                aria-hidden="true"
                className="absolute h-56 w-56 rounded-full border border-paper/10"
              />

              <div className="-rotate-6 rounded-[1.6rem] border border-ink/10 bg-paper p-4 text-ink shadow-hard-sm">
                <Cable className="h-14 w-14 text-moss" strokeWidth={1.7} />
              </div>

              <div className="absolute right-5 top-9 rotate-6 rounded-2xl border border-ink/10 bg-butter p-3 text-ink shadow-hard-sm">
                <BatteryCharging className="h-7 w-7" strokeWidth={2.2} />
              </div>

              <div className="absolute bottom-8 left-4 -rotate-6 rounded-full border border-ink/10 bg-flame p-3 text-ink shadow-hard-sm">
                <Droplets className="h-6 w-6" strokeWidth={2.2} />
              </div>

              <span className="absolute bottom-12 right-0 rotate-3 rounded-full bg-ink px-3 py-1.5 text-[10px] font-bold text-paper">
                Smart, not extra
              </span>
            </div>

            <div className="flex items-end justify-between gap-3 border-t border-paper/15 pt-4">
              <div>
                <p className="font-display text-2xl font-semibold leading-none">
                  Commuter Cable Kit
                </p>
                <p className="mt-1.5 text-xs text-paper/60">
                  Started as a plain zip pouch
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] uppercase tracking-wider text-paper/50">
                  Concept
                </p>
                <p className="font-display text-xl font-semibold">₹1,299</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute left-0 top-2 z-20 animate-float">
        <div className="-rotate-6 rounded-2xl border border-ink/10 bg-butter px-3.5 py-2.5 text-ink shadow-hard-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0" strokeWidth={2.4} />
            <div>
              <p className="text-xs font-extrabold leading-none">Admin approved</p>
              <p className="mt-1 text-[10px] font-semibold leading-none text-ink/55">
                Every listing reviewed
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-2 right-0 z-20 animate-float-slow">
        <div className="rotate-3 rounded-2xl border border-ink/10 bg-paper px-3.5 py-2.5 text-ink shadow-hard-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-flame">
              <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <div>
              <p className="text-xs font-extrabold leading-none">
                {badgeUpgrades} {badgeUpgrades === 1 ? 'upgrade' : 'upgrades'}
              </p>
              <p className="mt-1 text-[10px] font-semibold leading-none text-ink/55">
                1 much better product
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute right-7 top-0 z-20 flex h-[4.5rem] w-[4.5rem] -rotate-12 items-center justify-center rounded-full border border-ink/10 bg-flame text-center shadow-hard-sm sm:right-9 sm:h-20 sm:w-20"
      >
        <span className="font-display text-xs font-extrabold uppercase leading-[1.05] tracking-wide">
          Better
          <br />
          by design
        </span>
      </div>
    </div>
  );
}

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    productService
      .getProducts({ limit: 4, sort: 'newest' })
      .then(({ data }) => {
        if (cancelled) return;
        setProducts(data.products || []);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load fresh upgrades right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <section id="featured" className="scroll-mt-24 pt-20 sm:pt-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
              Fresh upgrades
            </p>
            <h2 className="mt-3 max-w-xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl">
              New on the <span className="italic text-moss">shelves.</span>
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink/65">
              The latest approved listings from UpNexa sellers — each one starts with an
              ordinary product and spells out every upgrade added to it.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-hard"
          >
            View the whole shop
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </Link>
        </div>

        <div className="mt-9">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <ProductCardSkeleton key={item} />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-dashed border-ink/20 bg-white/70 px-6 py-12 text-center">
              <p className="text-sm font-bold text-ink/65">{error}</p>
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all hover:-translate-y-0.5 hover:shadow-hard"
              >
                Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="grid gap-6 rounded-[2rem] border border-dashed border-ink/20 bg-white/70 p-7 sm:grid-cols-[1fr_auto] sm:items-center sm:p-10">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-butter px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">
                  <Sparkles className="h-3.5 w-3.5" />
                  Shelves being stocked
                </span>
                <h3 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em]">
                  No live upgrades just yet.
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink/60 sm:text-[15px]">
                  Sellers are getting their first listings approved. Be the first to put an
                  upgraded product on the shelf — or check back in a moment.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link
                  to="/register?role=seller"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-flame px-5 py-3 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard"
                >
                  Start selling
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-3 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-hard"
                >
                  Visit the shop
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-28 top-24 h-80 w-80 rounded-full bg-moss/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-[30rem] w-[30rem] rounded-full bg-flame/45 blur-3xl"
        />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] shadow-hard-sm">
                <Sparkles className="h-3.5 w-3.5 text-moss" />
                The upgrade marketplace
              </div>

              <h1 className="mt-6 max-w-3xl font-display text-[3rem] font-semibold leading-[0.94] tracking-[-0.045em] text-ink sm:text-7xl lg:text-[5.2rem]">
                Don’t just buy it. Buy the{' '}
                <span className="relative inline-block italic text-moss">
                  better
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 200 12"
                    preserveAspectRatio="none"
                    className="absolute -bottom-1 left-0 h-2.5 w-full text-ink/80 sm:-bottom-2"
                  >
                    <path
                      d="M3 8C48 2 108 2 197 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                version.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
                UpNexa is a marketplace for products that got better on purpose.
                Independent sellers take something ordinary, add genuinely
                useful features, and resell the upgraded version.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-flame px-6 py-3.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard"
                >
                  Browse the shop
                  <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                </Link>
                <Link
                  to="/#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-6 py-3.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper"
                >
                  See how it works
                  <ArrowDownRight className="h-4 w-4" strokeWidth={2.6} />
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5 text-xs font-semibold text-ink/60 sm:text-sm">
                {['Admin-approved listings', 'Free account to order', 'Secure card checkout'].map(
                  (item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-moss" strokeWidth={3} />
                      {item}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <ConceptCard />
            </div>
          </div>

          <div className="mt-16 grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-hard-sm sm:grid-cols-3">
            {stats.map((stat, index) => (
              <div
                key={stat.title}
                className={`p-6 sm:p-7 ${
                  index > 0
                    ? 'border-t border-ink/10 sm:border-l-2 sm:border-t-0'
                    : ''
                }`}
              >
                <p className="font-display text-4xl font-semibold leading-none text-moss sm:text-5xl">
                  {stat.value}
                </p>
                <p className="mt-3 text-sm font-extrabold">{stat.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/55">
                  {stat.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee />

      <FeaturedProducts />

      <section id="how-it-works" className="scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
                How it works
              </p>
              <h2 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]">
                Ordinary in.{' '}
                <span className="italic text-moss">Better</span> out.
              </h2>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg lg:justify-self-end">
              UpNexa is not another pile of generic listings. Every product has
              a clear starting point, a short list of upgrades, and a person
              behind it. Here is the whole idea in three moves.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.Icon;

              return (
                <article
                  key={step.number}
                  className={`group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[2rem] border border-ink/10 p-7 shadow-hard-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-hard ${step.surface}`}
                >
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${step.iconBox}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2.3} />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] ${step.chip}`}
                    >
                      {step.kicker}
                    </span>
                  </div>

                  <div className="relative z-10 mt-10">
                    <h3 className="max-w-xs font-display text-3xl font-semibold leading-[1.05] tracking-[-0.025em]">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-sm text-[15px] leading-relaxed opacity-75">
                      {step.text}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-7 right-4 select-none font-display text-[8.5rem] font-bold leading-none opacity-[0.07] ${step.numberColor}`}
                  >
                    {step.number}
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="difference" className="scroll-mt-24 pb-20 sm:pb-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="rounded-[2.5rem] border border-ink/10 bg-white p-5 shadow-hard sm:p-8 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-14">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
                  The UpNexa difference
                </p>
                <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl">
                  A listing should tell you{' '}
                  <span className="italic text-moss">what got better.</span>
                </h2>
                <p className="mt-5 text-base leading-relaxed text-ink/65">
                  No mystery bundles or empty marketing words. Every seller
                  shows the base product and every upgrade added to it, so you
                  can decide if the better version is actually better for you.
                </p>

                <ul className="mt-7 space-y-4">
                  {[
                    {
                      Icon: BadgeCheck,
                      text: 'Real upgrades listed one by one',
                    },
                    {
                      Icon: ShieldCheck,
                      text: 'Every product reviewed before it goes live',
                    },
                    {
                      Icon: TrendingUp,
                      text: 'Sellers get a clear view of their sales',
                    },
                  ].map(({ Icon, text }) => (
                    <li key={text} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-paper">
                        <Icon className="h-4 w-4" strokeWidth={2.4} />
                      </span>
                      <span className="text-sm font-bold sm:text-[15px]">
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2rem] border border-ink/10 bg-paper p-4 shadow-hard-sm sm:p-5">
                <div className="flex items-center justify-between gap-4 px-1 pb-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/45">
                    Same starting point
                  </p>
                  <span className="hidden rounded-full bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ink sm:inline-flex">
                    Side by side
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
                  <div className="flex flex-col rounded-[1.5rem] border border-dashed border-ink/15 bg-white p-5">
                    <span className="w-fit rounded-full bg-ink/5 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink/50">
                      Ordinary
                    </span>
                    <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                      Plain tote bag
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm text-ink/55">
                      {ordinaryFeatures.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-0.5 w-3 shrink-0 rounded-full bg-ink/30"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-center">
                    <span className="flex h-10 w-10 rotate-90 items-center justify-center rounded-full border border-ink/10 bg-ink text-paper sm:rotate-0">
                      <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                    </span>
                  </div>

                  <div className="flex flex-col rounded-[1.5rem] border border-ink/10 bg-butter p-5 shadow-hard-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="w-fit rounded-full bg-ink px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-paper">
                        Upgraded
                      </span>
                      <span className="rounded-full border border-ink/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink/60">
                        +3 upgrades
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                      Commuter tote
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm font-semibold text-ink/80">
                      {upgradedFeatures.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink text-paper">
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-ink/10 bg-white px-4 py-3 text-xs font-semibold text-ink/60 sm:text-sm">
                  <Sparkles className="h-4 w-4 shrink-0 text-moss" />
                  Same base product. Three upgrades that make it worth choosing.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="categories"
        className="dark-texture scroll-mt-0 border-y border-ink/10 py-20 text-paper sm:py-28"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-flame">
                The aisles
              </p>
              <h2 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-[3.6rem]">
                Six categories.{' '}
                <span className="italic text-flame">Zero</span> filler.
              </h2>
            </div>
            <p className="max-w-md text-base leading-relaxed text-paper/60 lg:justify-self-end">
              Six focused aisles, each one for products where an upgrade genuinely changes how
              the thing works. Pick one to jump straight into the shop.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATALOG_CATEGORIES.map((category, index) => {
              const Icon = category.Icon;

              return (
                <Link
                  key={category.name}
                  to={`/shop?category=${encodeURIComponent(category.name)}`}
                  className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-paper/15 bg-paper/5 p-6 text-paper transition-all duration-300 hover:-translate-y-1.5 hover:border-ink hover:bg-flame hover:text-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-flame/50"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-paper/15 bg-paper/10 text-flame transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                      <Icon className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <span className="font-display text-lg font-semibold text-paper/30 group-hover:text-ink/40">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-12 font-display text-2xl font-semibold tracking-[-0.02em]">
                    {category.name}
                  </h3>
                  <p className="mt-2 min-h-12 text-sm leading-relaxed text-paper/60 group-hover:text-ink/70">
                    {category.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-paper/10 pt-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-paper/50 group-hover:border-ink/20 group-hover:text-ink/70">
                    Explore aisle
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={2.5}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="for-sellers" className="scroll-mt-24 py-20 sm:py-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-butter p-7 shadow-hard sm:p-10 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[3rem] border-ink/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/45 blur-2xl"
            />

            <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-paper">
                  <Sparkles className="h-3.5 w-3.5 text-flame" />
                  For sellers
                </span>
                <h2 className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-[3.8rem]">
                  Got a plain product and a{' '}
                  <span className="italic">smart idea?</span>
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
                  Turn it into an UpNexa listing. Show what it started as, list
                  every feature you added, and let the better version speak for
                  itself.
                </p>
              </div>

              <div className="relative rounded-[1.75rem] border border-ink/10 bg-paper p-6 shadow-hard-sm">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink/45">
                  Your seller toolkit
                </p>
                <ul className="mt-5 space-y-4">
                  {sellerPoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-flame text-ink">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <span className="text-sm font-bold leading-snug">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-col gap-3 border-t border-ink/10 pt-5">
                  <Link
                    to="/register?role=seller"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-ink px-5 py-3 text-sm font-extrabold text-paper shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame hover:text-ink hover:shadow-hard"
                  >
                    Open your seller shop
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />
                  </Link>
                  <p className="text-center text-xs font-semibold text-ink/55">
                    Already selling?{' '}
                    <Link
                      to="/login"
                      className="font-extrabold text-ink underline decoration-2 underline-offset-2 transition-colors hover:text-moss"
                    >
                      Log in to your studio
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
