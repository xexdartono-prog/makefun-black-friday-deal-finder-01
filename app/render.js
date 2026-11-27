// Rendering for DealLedger: turns deal records into cards, the detail
// panel and the summary strip. All text here is the site's own wording.

import { CHECKED_ON } from './deals.js';
import {
  VERDICT_LABELS,
  dealScore,
  discountPct,
  formatMoney,
  savedAmount,
  similarDeals,
} from './finder.js';

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function verdictChip(deal) {
  return '<span class="chip chip-' + deal.verdict + '">' + VERDICT_LABELS[deal.verdict] + '</span>';
}

export function scoreMeter(deal) {
  const score = dealScore(deal);
  return (
    '<div class="score" aria-label="Deal score ' + score + ' of 99">' +
    '<span class="score-num">' + score + '</span>' +
    '<span class="score-bar"><span style="width:' + score + '%"></span></span>' +
    '<span class="score-label">score</span></div>'
  );
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="store">' + escapeHtml(deal.store) + '</span>' +
    '<span class="cat">' + escapeHtml(deal.category) + '</span>' + verdictChip(deal) + '</div>' +
    '<h3><a href="#/deal/' + deal.id + '">' + escapeHtml(deal.name) + '</a></h3>' +
    '<div class="prices"><span class="sale">' + formatMoney(deal.sale) + '</span>' +
    '<span class="usual">' + formatMoney(deal.usual) + '</span>' +
    '<span class="off">-' + pct + '%</span></div>' +
    '<p class="saved">You save ' + formatMoney(savedAmount(deal)) + ' against the usual price.</p>' +
    scoreMeter(deal) +
    '<p class="evidence">' + escapeHtml(deal.evidence) + '</p>' +
    '<p class="meta">Checked ' + CHECKED_ON + ' · ' + escapeHtml(deal.source) + '</p>' +
    '<p class="condition">' + escapeHtml(deal.condition) + '</p>' +
    '<div class="card-actions"><a class="buy" href="' + deal.url + '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) + '</a>' +
    '<a class="details" href="#/deal/' + deal.id + '">Why this verdict?</a></div>' +
    '</article>'
  );
}

export function renderGrid(container, deals) {
  if (!deals.length) {
    container.innerHTML =
      '<div class="empty"><h3>No deals match those filters</h3>' +
      '<p>Loosen the discount floor or clear the search to see the full list again.</p></div>';
    return;
  }
  container.innerHTML = deals.map(dealCard).join('');
}

export function renderStats(container, stats) {
  container.innerHTML =
    '<div class="stat"><strong>' + stats.total + '</strong><span>deals checked</span></div>' +
    '<div class="stat"><strong>' + stats.stores + '</strong><span>stores compared</span></div>' +
    '<div class="stat"><strong>-' + stats.best + '%</strong><span>deepest cut</span></div>' +
    '<div class="stat"><strong>' + stats.strongCount + '</strong><span>strong or new-low</span></div>';
}

export function renderDetail(container, deals, deal) {
  const pct = discountPct(deal);
  const similar = similarDeals(deals, deal)
    .map(
      (other) =>
        '<li><a href="#/deal/' + other.id + '">' + escapeHtml(other.name) + '</a>' +
        '<span>' + formatMoney(other.sale) + ' at ' + escapeHtml(other.store) + ' (-' + discountPct(other) + '%)</span></li>',
    )
    .join('');
  container.innerHTML =
    '<a class="back" href="#/">← All deals</a>' +
    '<div class="card-top"><span class="store">' + escapeHtml(deal.store) + '</span>' +
    '<span class="cat">' + escapeHtml(deal.category) + '</span>' + verdictChip(deal) + '</div>' +
    '<h2>' + escapeHtml(deal.name) + '</h2>' +
    '<div class="prices big"><span class="sale">' + formatMoney(deal.sale) + '</span>' +
    '<span class="usual">' + formatMoney(deal.usual) + '</span>' +
    '<span class="off">-' + pct + '%</span></div>' +
    scoreMeter(deal) +
    '<section class="panel"><h3>The maths</h3>' +
    '<p>Usual price ' + formatMoney(deal.usual) + ' minus sale price ' + formatMoney(deal.sale) +
    ' leaves ' + formatMoney(savedAmount(deal)) + ' saved, which is ' + pct + '% off.</p></section>' +
    '<section class="panel"><h3>Is it really a deal?</h3><p>' + escapeHtml(deal.evidence) + '</p>' +
    '<p class="meta">Checked ' + CHECKED_ON + ' · Source: ' + escapeHtml(deal.source) + '</p>' +
    '<p class="condition">' + escapeHtml(deal.condition) + '</p></section>' +
    '<a class="buy wide" href="' + deal.url + '" target="_blank" rel="noopener">Open this product at ' +
    escapeHtml(deal.store) + '</a>' +
    (similar
      ? '<section class="panel"><h3>Cheaper alternatives in ' + escapeHtml(deal.category) + '</h3><ul class="similar">' + similar + '</ul></section>'
      : '') +
    '<p class="fineprint">Prices were read on ' + CHECKED_ON + ' and can change or sell out. Confirm the price on the store page before you pay.</p>';
}
