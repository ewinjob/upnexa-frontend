import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Store,
} from 'lucide-react';
import PageHeading from '../../components/ui/PageHeading.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';
import { useToast } from '../../context/ToastContext.jsx';
import { adminService } from '../../services/admin.service.js';
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  initials,
  pluralize,
} from '../../utils/format.js';

const FILTERS = [
  { value: 'all', label: 'All sellers' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
];

export default function AdminSellers() {
  const toast = useToast();
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState('all');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    adminService
      .getSellers()
      .then(({ data }) => {
        if (!cancelled) setSellers(data.sellers || []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err, 'Could not load sellers right now.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const activeCount = sellers.filter((seller) => seller.status === 'active').length;
  const suspendedCount = sellers.length - activeCount;
  const counts = { all: sellers.length, active: activeCount, suspended: suspendedCount };
  const visible =
    filter === 'all' ? sellers : sellers.filter((seller) => seller.status === filter);

  async function handleToggleStatus() {
    if (!confirmTarget) return;
    const { seller, nextStatus } = confirmTarget;
    setActing(true);

    try {
      const { data } = await adminService.updateSellerStatus(seller._id, nextStatus);
      setSellers((current) =>
        current.map((item) =>
          item._id === seller._id
            ? { ...item, status: data.seller?.status || nextStatus }
            : item
        )
      );
      toast.success(data.message || 'Seller status updated.');
      setConfirmTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update this seller.'));
    } finally {
      setActing(false);
    }
  }

  const suspending = confirmTarget?.nextStatus === 'suspended';
  const targetName = confirmTarget?.seller?.shopName || confirmTarget?.seller?.name || 'this seller';

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Sellers"
        title="Who's selling on UpNexa."
        text="Check each seller's catalogue and sales at a glance. Suspending an account blocks their login and hides their products from the shop until you reactivate them."
      />

      {loading ? (
        <div className="space-y-4" role="status" aria-label="Loading sellers">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-56 animate-pulse rounded-[2rem] border border-ink/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          Icon={AlertTriangle}
          eyebrow="Connection hiccup"
          title="We couldn't load sellers."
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
      ) : sellers.length === 0 ? (
        <EmptyState
          Icon={Store}
          eyebrow="No sellers yet"
          title="Nobody has opened a seller shop yet."
          text="When someone registers as a seller, their account shows up here with their products and sales so you can keep an eye on the marketplace."
          action={
            <Link to="/admin" className={btnLight}>
              Back to dashboard
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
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

          {visible.length === 0 ? (
            <EmptyState
              Icon={Store}
              eyebrow={filter === 'suspended' ? 'Suspended' : 'Active'}
              title="No sellers in this view."
              text="Everyone is in the other bucket right now. Switch the filter to see all sellers."
              action={
                <button type="button" onClick={() => setFilter('all')} className={btnLight}>
                  Show all sellers
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              {visible.map((seller) => {
                const suspended = seller.status === 'suspended';

                return (
                  <article
                    key={seller._id}
                    className="rounded-[2rem] border border-ink/10 bg-white p-5 shadow-hard-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ink/10 text-sm font-extrabold ${
                            suspended ? 'bg-berry/15 text-berry' : 'bg-ink text-paper'
                          }`}
                        >
                          {initials(seller.shopName || seller.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl font-semibold leading-tight tracking-[-0.02em]">
                              {seller.shopName || seller.name}
                            </h3>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border border-ink/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] ${
                                suspended ? 'bg-berry/15 text-berry' : 'bg-moss text-paper'
                              }`}
                            >
                              {suspended ? (
                                <Ban className="h-3 w-3" strokeWidth={2.8} />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" strokeWidth={2.8} />
                              )}
                              {suspended ? 'Suspended' : 'Active'}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-ink/70">{seller.name}</p>
                          <p className="mt-0.5 break-all text-xs font-semibold text-ink/50">
                            {seller.email}
                            {seller.phone ? ` · ${seller.phone}` : ''}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-ink/45">
                            Joined {formatDate(seller.createdAt)}
                          </p>
                          {suspended && (
                            <p className="mt-2 text-xs font-bold leading-relaxed text-berry">
                              Login is blocked and their products are hidden from the shop.
                              Existing orders are not affected.
                            </p>
                          )}
                        </div>
                      </div>

                      {suspended ? (
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ seller, nextStatus: 'active' })}
                          className={btnLight}
                        >
                          <CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />
                          Reactivate seller
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ seller, nextStatus: 'suspended' })}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-flame hover:shadow-hard"
                        >
                          <Ban className="h-4 w-4" strokeWidth={2.5} />
                          Suspend seller
                        </button>
                      )}
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 border-t-2 border-dashed border-ink/10 pt-4 sm:grid-cols-4">
                      <div className="rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                        <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                          Products
                        </dt>
                        <dd className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em]">
                          {seller.productCount}
                        </dd>
                        <dd className="text-[11px] font-semibold text-ink/45">
                          {seller.approvedCount} live · {seller.pendingCount} in review
                        </dd>
                      </div>
                      <div className="rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                        <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                          Sales orders
                        </dt>
                        <dd className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em]">
                          {seller.ordersCount}
                        </dd>
                        <dd className="text-[11px] font-semibold text-ink/45">
                          Paid orders with their items
                        </dd>
                      </div>
                      <div className="rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                        <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                          Units sold
                        </dt>
                        <dd className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em]">
                          {seller.unitsSold}
                        </dd>
                        <dd className="text-[11px] font-semibold text-ink/45">
                          {pluralize(seller.unitsSold, 'item')} shipped
                        </dd>
                      </div>
                      <div className="rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                        <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                          Revenue
                        </dt>
                        <dd className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em]">
                          {formatCurrency(seller.revenue)}
                        </dd>
                        <dd className="text-[11px] font-semibold text-ink/45">
                          Items only, excluded cancellations
                        </dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
          )}

          <Link
            to="/admin/products?status=pending"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink/65 underline decoration-2 decoration-moss/50 underline-offset-4 transition-colors hover:text-ink"
          >
            Go to product approvals
            <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
          </Link>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => !acting && setConfirmTarget(null)}
        onConfirm={handleToggleStatus}
        loading={acting}
        tone={suspending ? 'danger' : 'default'}
        title={suspending ? 'Suspend this seller?' : 'Reactivate this seller?'}
        description={
          suspending
            ? `"${targetName}" won't be able to log in and their products disappear from the shop straight away. Their existing orders stay visible. You can reactivate them anytime.`
            : `"${targetName}" will be able to log in again, and their approved products return to the shop right away.`
        }
        confirmLabel={suspending ? 'Suspend seller' : 'Reactivate seller'}
        cancelLabel="Cancel"
      />
    </div>
  );
}
