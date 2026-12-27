export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount || 0));
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
}

export function getDiscountedPrice(price, discountPercentage) {
  const p = Number(price || 0);
  const d = Number(discountPercentage || 0);
  return Number((p * (1 - d / 100)).toFixed(2));
}
