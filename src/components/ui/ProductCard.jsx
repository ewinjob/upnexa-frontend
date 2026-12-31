import { Link } from 'react-router-dom';
import { ArrowUpRight, Store } from 'lucide-react';
import ProductImage from './ProductImage.jsx';
import { discountPercent, formatCurrency } from '../../utils/format.js';

export default function ProductCard({ product }) {
  const upgrades = product.upgrades?.length || 0;
  const discount = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group block h-full rounded-[1.25rem] focus:outline-none focus-visible:ring-4 focus-visible:ring-moss/40 sm:rounded-[1.75rem]"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-ink/10 bg-white shadow-hard-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-hard sm:rounded-[1.75rem]">
        <div className="relative aspect-square overflow-hidden border-b border-ink/10 bg-paper-deep sm:aspect-[4/3]">
          <ProductImage
            src={product.image?.url}
            alt={product.title}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
          />

          <span className="absolute left-2 top-2 max-w-[62%] truncate rounded-full border border-ink/10 bg-paper px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.08em] text-ink sm:left-3 sm:top-3 sm:max-w-[65%] sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.1em]">
            {product.category}
          </span>

          {upgrades > 0 && (
            <span className="absolute right-2 top-2 rounded-full border border-ink/10 bg-flame px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.06em] text-ink sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.08em]">
              +{upgrades}
              <span className="hidden sm:inline"> {upgrades === 1 ? 'upgrade' : 'upgrades'}</span>
            </span>
          )}

          {soldOut && (
            <span className="absolute bottom-2 left-2 rounded-full border border-ink/10 bg-ink px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.08em] text-paper sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.1em]">
              Sold out
            </span>
          )}

          {lowStock && (
            <span className="absolute bottom-2 left-2 rounded-full border border-ink/10 bg-butter px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.08em] text-ink sm:bottom-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.1em]">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3 sm:p-5">
          <p className="truncate text-[8px] font-extrabold uppercase tracking-[0.12em] text-moss sm:text-[10px] sm:tracking-[0.16em]">
            Upgraded from {product.baseProduct}
          </p>
          <h3 className="mt-1 line-clamp-2 font-display text-[15px] font-semibold leading-[1.15] tracking-[-0.01em] sm:mt-2 sm:line-clamp-none sm:text-[1.4rem] sm:leading-[1.1] sm:tracking-[-0.02em]">
            {product.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ink/60 sm:mt-2 sm:text-sm sm:leading-relaxed">
            {product.tagline}
          </p>

          <div className="mt-auto pt-3 sm:pt-5">
            <div className="flex items-end justify-between gap-2 border-t-2 border-dashed border-ink/10 pt-2.5 sm:gap-3 sm:pt-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-2">
                  <span className="font-display text-base font-semibold leading-none tracking-[-0.01em] sm:text-2xl sm:tracking-[-0.02em]">
                    {formatCurrency(product.price)}
                  </span>
                  {discount > 0 && (
                    <span className="text-[10px] font-bold text-ink/40 line-through sm:text-xs">
                      {formatCurrency(product.compareAtPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1 truncate text-[9px] font-semibold text-ink/50 sm:mt-1.5 sm:text-[11px]">
                  <Store className="hidden h-3 w-3 shrink-0 sm:block" strokeWidth={2.4} aria-hidden="true" />
                  <span className="truncate">
                    {product.seller?.shopName || product.seller?.name || 'UpNexa seller'}
                  </span>
                </p>
              </div>
              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink transition-colors duration-300 group-hover:bg-flame sm:flex">
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-ink/10 bg-white sm:rounded-[1.75rem]">
      <div className="aspect-square animate-pulse border-b border-ink/10 bg-paper-deep sm:aspect-[4/3]" />
      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        <div className="h-2 w-2/5 animate-pulse rounded-full bg-paper-deep sm:h-3" />
        <div className="h-5 w-4/5 animate-pulse rounded-lg bg-paper-deep sm:h-6" />
        <div className="h-3 w-full animate-pulse rounded-full bg-paper-deep sm:h-4" />
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 sm:pt-5">
          <div className="h-6 w-16 animate-pulse rounded-lg bg-paper-deep sm:h-7 sm:w-24" />
          <div className="hidden h-9 w-9 animate-pulse rounded-full bg-paper-deep sm:block" />
        </div>
      </div>
    </div>
  );
}
