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
      className="group block h-full rounded-[1.75rem] focus:outline-none focus-visible:ring-4 focus-visible:ring-moss/40"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white shadow-hard-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-hard">
        <div className="relative aspect-[4/3] overflow-hidden border-b border-ink/10 bg-paper-deep">
          <ProductImage
            src={product.image?.url}
            alt={product.title}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
          />

          <span className="absolute left-3 top-3 max-w-[65%] truncate rounded-full border border-ink/10 bg-paper px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
            {product.category}
          </span>

          {upgrades > 0 && (
            <span className="absolute right-3 top-3 rounded-full border border-ink/10 bg-flame px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
              +{upgrades} {upgrades === 1 ? 'upgrade' : 'upgrades'}
            </span>
          )}

          {soldOut && (
            <span className="absolute bottom-3 left-3 rounded-full border border-ink/10 bg-ink px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-paper">
              Sold out
            </span>
          )}

          {lowStock && (
            <span className="absolute bottom-3 left-3 rounded-full border border-ink/10 bg-butter px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-moss">
            Upgraded from {product.baseProduct}
          </p>
          <h3 className="mt-2 font-display text-[1.4rem] font-semibold leading-[1.1] tracking-[-0.02em]">
            {product.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/60">{product.tagline}</p>

          <div className="mt-auto pt-5">
            <div className="flex items-end justify-between gap-3 border-t-2 border-dashed border-ink/10 pt-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-2xl font-semibold leading-none tracking-[-0.02em]">
                    {formatCurrency(product.price)}
                  </span>
                  {discount > 0 && (
                    <span className="text-xs font-bold text-ink/40 line-through">
                      {formatCurrency(product.compareAtPrice)}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 flex items-center gap-1 truncate text-[11px] font-semibold text-ink/50">
                  <Store className="h-3 w-3 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                  <span className="truncate">
                    {product.seller?.shopName || product.seller?.name || 'UpNexa seller'}
                  </span>
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink transition-colors duration-300 group-hover:bg-flame">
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
    <div className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white">
      <div className="aspect-[4/3] animate-pulse border-b border-ink/10 bg-paper-deep" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="h-3 w-2/5 animate-pulse rounded-full bg-paper-deep" />
        <div className="h-6 w-4/5 animate-pulse rounded-lg bg-paper-deep" />
        <div className="h-4 w-full animate-pulse rounded-full bg-paper-deep" />
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="h-7 w-24 animate-pulse rounded-lg bg-paper-deep" />
          <div className="h-9 w-9 animate-pulse rounded-full bg-paper-deep" />
        </div>
      </div>
    </div>
  );
}
