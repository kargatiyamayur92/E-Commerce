export function formatCurrency(amount: number | string | undefined | null): string {
  const value = Number(amount ?? 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isNaN(value) ? 0 : value);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Converts HTML `<input type="date">` (YYYY-MM-DD) to backend coupon format (DD-MM-YYYY)
 */
export function toBackendCouponDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}-${month}-${year}`;
}

export function getStatusBadgeClass(status?: string): string {
  const normalized = (status || '').toUpperCase();
  switch (normalized) {
    case 'DELIVERED':
    case 'SUCCESS':
    case 'ACTIVE':
    case 'CONFIRMED':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';
    case 'SHIPPED':
    case 'PROCESSING':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30';
    case 'PENDING':
    case 'PLACED':
      return 'bg-amber-500/20 text-amber-300 border-amber-400/30';
    case 'CANCELLED':
    case 'FAILED':
    case 'INACTIVE':
      return 'bg-rose-500/20 text-rose-300 border-rose-400/30';
    default:
      return 'bg-slate-500/20 text-slate-300 border-slate-400/30';
  }
}

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (typeof error === 'object' && error !== null) {
    const err = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    if (err.response?.data?.message) return err.response.data.message;
    if (err.message) return err.message;
  }
  return fallback;
}
