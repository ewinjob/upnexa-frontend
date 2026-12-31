import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from '../../components/ui/ProductCard.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { Select, inputClass } from '../../components/ui/Field.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { CATEGORIES, SORT_OPTIONS } from '../../constants/catalog.js';
import { productService } from '../../services/product.service.js';
import { getErrorMessage } from '../../utils/format.js';

const PAGE_SIZE = 8;

function FilterChip({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-butter px-2.5 py-1 text-[11px] font-extrabold text-ink">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className="flex h-4 w-4 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-flame hover:text-ink"
      >
        <X className="h-2.5 w-2.5" strokeWidth={3.5} />
      </button>
    </span>
  );
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const updateParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([key, value]) => {
        const isDefault =
          value === '' ||
          value === null ||
          value === undefined ||
          (key === 'page' && Number(value) <= 1) ||
          (key === 'sort' && value === 'newest');

        if (isDefault) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) return undefined;

    const timer = window.setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput, q, updateParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    productService
      .getProducts({ search: q, category, sort, page, limit: PAGE_SIZE })
      .then(({ data }) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setMeta({ page: data.page || 1, pages: data.pages || 1, total: data.total || 0 });

        if (data.products?.length === 0 && data.total > 0 && data.page > data.pages) {
          updateParams({ page: 1 });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, 'Could not load the shop right now.'));
        setProducts([]);
        setMeta({ page: 1, pages: 1, total: 0 });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, category, sort, page, reloadKey, updateParams]);

  function clearSearch() {
    setSearchInput('');
    updateParams({ q: '', page: 1 });
  }

  function clearFilters() {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  function goToPage(nextPage) {
    updateParams({ page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const hasFilters = Boolean(q || category || sort !== 'newest');
  const trimmedQuery = q.trim();
  const start = meta.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = start === 0 ? 0 : start + products.length - 1;

  return (
    <div className="pb-20 sm:pb-24">
      <section className="relative overflow-hidden pb-4 pt-10 sm:pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-flame/10 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.72fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
                The shop
              </p>
              <h1 className="mt-3 max-w-2xl font-display text-5xl font-semibold leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-[4.4rem]">
                Shop the <span className="italic text-moss">upgrades.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">
                Every product here started as something ordinary and got a little better on
                purpose. Search, pick an aisle, and see exactly what changed.
              </p>
            </div>

            <div className="hidden justify-self-end rounded-[1.75rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:block">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink/45">
                Delivery note
              </p>
              <p className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em]">
                Free over ₹999
              </p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-ink/55">
                Flat ₹49 delivery below that. Secure card checkout.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-ink/10 bg-white p-3 shadow-hard-sm sm:p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_13rem_12rem]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search upgrades, products or base items…"
                  aria-label="Search products"
                  className={`${inputClass} pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden`}
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-ink/60 transition-colors hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2.8} />
                  </button>
                )}
              </div>

              <Select
                aria-label="Filter by category"
                value={category}
                onChange={(event) => updateParams({ category: event.target.value, page: 1 })}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>

              <Select
                aria-label="Sort products"
                value={sort}
                onChange={(event) => updateParams({ sort: event.target.value, page: 1 })}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            {hasFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2 px-1 pb-0.5">
                {q && (
                  <FilterChip
                    label={`Search: “${q}”`}
                    onRemove={clearSearch}
                  />
                )}
                {category && (
                  <FilterChip
                    label={category}
                    onRemove={() => updateParams({ category: '', page: 1 })}
                  />
                )}
                {sort !== 'newest' && (
                  <FilterChip
                    label={
                      SORT_OPTIONS.find((option) => option.value === sort)?.label || sort
                    }
                    onRemove={() => updateParams({ sort: '', page: 1 })}
                  />
                )}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold text-ink/60 transition-colors hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Clear all
                </button>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-ink/60" aria-live="polite">
              {loading
                ? 'Looking through the shelves…'
                : error
                  ? 'Could not load products'
                  : meta.total === 0
                    ? 'No products found'
                    : `Showing ${start}–${end} of ${meta.total} ${meta.total === 1 ? 'upgrade' : 'upgrades'}`}
            </p>
            {!loading && !error && meta.total > 0 && (
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/40">
                Page {meta.page} of {meta.pages}
              </p>
            )}
          </div>

          <div className="mt-5">
            {error ? (
              <EmptyState
                Icon={AlertTriangle}
                eyebrow="Connection hiccup"
                title="We couldn't load the shelves."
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
            ) : loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            ) : products.length === 0 ? (
              trimmedQuery || category ? (
                <EmptyState
                  Icon={SearchX}
                  eyebrow="Nothing matched"
                  title="No upgrades match that search."
                  text="Try a different word, widen the category, or clear the filters to see everything on the shelves."
                  action={
                    <>
                      <button type="button" onClick={clearFilters} className={btnPrimary}>
                        <RotateCcw className="h-4 w-4" strokeWidth={2.6} />
                        Clear filters
                      </button>
                      <Link to="/shop" className={btnLight}>
                        Browse all products
                      </Link>
                    </>
                  }
                />
              ) : (
                <EmptyState
                  eyebrow="Shelves being stocked"
                  title="No live upgrades just yet."
                  text="Sellers are getting their first products approved. Be the first to put an upgraded product on the shelf — it only takes one listing."
                  action={
                    <>
                      <Link to="/register?role=seller" className={btnPrimary}>
                        Start selling
                        <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
                      </Link>
                      <Link to="/" className={btnLight}>
                        <ArrowLeft className="h-4 w-4" strokeWidth={2.6} />
                        Back to home
                      </Link>
                    </>
                  }
                />
              )
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>

          {!loading && !error && meta.pages > 1 && (
            <nav
              aria-label="Shop pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-ink shadow-hard-sm transition-all hover:-translate-y-0.5 hover:bg-paper disabled:pointer-events-none disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
                Prev
              </button>

              {Array.from({ length: meta.pages }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => goToPage(number)}
                  aria-current={number === page ? 'page' : undefined}
                  aria-label={`Page ${number}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-sm font-extrabold transition-all ${
                    number === page
                      ? 'bg-flame text-ink shadow-hard-sm'
                      : 'bg-white text-ink hover:bg-paper'
                  }`}
                >
                  {number}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page >= meta.pages}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 py-2 text-xs font-extrabold text-ink shadow-hard-sm transition-all hover:-translate-y-0.5 hover:bg-paper disabled:pointer-events-none disabled:opacity-40"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.6} />
              </button>
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
