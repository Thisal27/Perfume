const lkr = new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 });

export function formatLKR(amount) {
  return `LKR ${lkr.format(amount)}`;
}
