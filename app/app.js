// DealLedger app wiring: reads the filter controls, keeps the URL hash in
// step with the view, and routes between the deal list and a deal's detail.

import { DEALS } from './deals.js';
import { filterDeals, sortDeals, summaryStats, uniqueValues } from './finder.js';
import { renderDetail, renderGrid, renderStats } from './render.js';

const els = {
  stats: document.getElementById('stats'),
  grid: document.getElementById('grid'),
  detail: document.getElementById('detail'),
  count: document.getElementById('count'),
  search: document.getElementById('search'),
  category: document.getElementById('category'),
  store: document.getElementById('store'),
  verdict: document.getElementById('verdict'),
  discount: document.getElementById('discount'),
  discountValue: document.getElementById('discount-value'),
  sort: document.getElementById('sort'),
  reset: document.getElementById('reset'),
  listView: document.getElementById('list-view'),
};

const state = { query: '', category: 'All', store: 'All', verdict: 'All', minDiscount: 0, sort: 'score' };

function fillSelect(select, values, allLabel) {
  select.innerHTML =
    '<option value="All">' + allLabel + '</option>' +
    values.map((value) => '<option value="' + value + '">' + value + '</option>').join('');
}

function readHashState() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = hash.split('?');
  const params = new URLSearchParams(query);
  state.query = params.get('q') ?? '';
  state.category = params.get('cat') ?? 'All';
  state.store = params.get('store') ?? 'All';
  state.verdict = params.get('verdict') ?? 'All';
  state.minDiscount = Number(params.get('min') ?? 0) || 0;
  state.sort = params.get('sort') ?? 'score';
  return path;
}

function writeHashState() {
  const params = new URLSearchParams();
  if (state.query) params.set('q', state.query);
  if (state.category !== 'All') params.set('cat', state.category);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.verdict !== 'All') params.set('verdict', state.verdict);
  if (state.minDiscount > 0) params.set('min', String(state.minDiscount));
  if (state.sort !== 'score') params.set('sort', state.sort);
  const suffix = params.toString();
  history.replaceState(null, '', '#/' + (suffix ? '?' + suffix : ''));
}

function syncControls() {
  els.search.value = state.query;
  els.category.value = state.category;
  els.store.value = state.store;
  els.verdict.value = state.verdict;
  els.discount.value = String(state.minDiscount);
  els.discountValue.textContent = state.minDiscount + '%+';
  els.sort.value = state.sort;
}

function showList() {
  els.detail.hidden = true;
  els.listView.hidden = false;
  const visible = sortDeals(filterDeals(DEALS, state), state.sort);
  renderGrid(els.grid, visible);
  els.count.textContent =
    'Showing ' + visible.length + ' of ' + DEALS.length + ' checked deals';
}

function showDetail(id) {
  const deal = DEALS.find((item) => item.id === id);
  if (!deal) {
    showList();
    return;
  }
  els.listView.hidden = true;
  els.detail.hidden = false;
  renderDetail(els.detail, DEALS, deal);
  window.scrollTo(0, 0);
}

function route() {
  const path = readHashState();
  syncControls();
  if (path.startsWith('deal/')) showDetail(path.slice('deal/'.length));
  else showList();
}

function onControlsChanged() {
  state.query = els.search.value;
  state.category = els.category.value;
  state.store = els.store.value;
  state.verdict = els.verdict.value;
  state.minDiscount = Number(els.discount.value) || 0;
  state.sort = els.sort.value;
  els.discountValue.textContent = state.minDiscount + '%+';
  writeHashState();
  showList();
}

fillSelect(els.category, uniqueValues(DEALS, 'category'), 'All categories');
fillSelect(els.store, uniqueValues(DEALS, 'store'), 'All stores');
renderStats(els.stats, summaryStats(DEALS));

for (const control of [els.search, els.category, els.store, els.verdict, els.discount, els.sort]) {
  control.addEventListener('input', onControlsChanged);
  control.addEventListener('change', onControlsChanged);
}
els.reset.addEventListener('click', () => {
  Object.assign(state, { query: '', category: 'All', store: 'All', verdict: 'All', minDiscount: 0, sort: 'score' });
  syncControls();
  writeHashState();
  showList();
});
window.addEventListener('hashchange', route);
route();
