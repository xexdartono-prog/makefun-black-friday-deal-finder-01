// Filtering, sorting and scoring for DealLedger. Pure functions over the
// deal records: no DOM access here, so the same code drives the list, the
// detail view and the summary numbers.

export function discountPct(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

const VERDICT_POINTS = {
  'new-low': 22,
  strong: 16,
  routine: 6,
  inflated: -14,
};

export const VERDICT_LABELS = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
  inflated: 'Inflated sale',
};

// Score blends the size of the cut with the honesty signal: a deep discount
// on an inflated usual price should not outrank a smaller true low.
export function dealScore(deal) {
  const raw = discountPct(deal) * 0.72 + (VERDICT_POINTS[deal.verdict] ?? 0);
  return Math.max(1, Math.min(99, Math.round(raw)));
}

export function formatMoney(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function uniqueValues(deals, key) {
  return [...new Set(deals.map((deal) => deal[key]))].sort();
}

export function filterDeals(deals, state) {
  const needle = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (state.verdict !== 'All' && deal.verdict !== state.verdict) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (needle && !(deal.name + ' ' + deal.store + ' ' + deal.category).toLowerCase().includes(needle)) return false;
    return true;
  });
}

export function sortDeals(deals, sortKey) {
  const list = [...deals];
  if (sortKey === 'discount') list.sort((a, b) => discountPct(b) - discountPct(a) || dealScore(b) - dealScore(a));
  else if (sortKey === 'saved') list.sort((a, b) => savedAmount(b) - savedAmount(a));
  else if (sortKey === 'price') list.sort((a, b) => a.sale - b.sale);
  else list.sort((a, b) => dealScore(b) - dealScore(a) || discountPct(b) - discountPct(a));
  return list;
}

export function summaryStats(deals) {
  const stores = uniqueValues(deals, 'store').length;
  const best = deals.reduce((top, deal) => Math.max(top, discountPct(deal)), 0);
  const average = deals.length
    ? Math.round(deals.reduce((sum, deal) => sum + discountPct(deal), 0) / deals.length)
    : 0;
  const strongCount = deals.filter((deal) => deal.verdict === 'new-low' || deal.verdict === 'strong').length;
  return { total: deals.length, stores, best, average, strongCount };
}

export function similarDeals(deals, deal, limit = 3) {
  return deals
    .filter((other) => other.id !== deal.id && other.category === deal.category)
    .sort((a, b) => a.sale - b.sale)
    .slice(0, limit);
}
