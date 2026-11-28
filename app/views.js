// The pages of Friday Lantern, as strings of HTML. Every value that comes
// from the deal data is escaped before it reaches the page, so a stray
// character in a title can never break the layout or run a script.

import { discountOf, savedOf } from "./filters.js";

const escape = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

// "2026-11-28T07:00:00Z" -> "28 Nov 2026, 07:00 UTC"
export function checkedLabel(iso) {
  const date = new Date(iso);
  const month = date.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hour = String(date.getUTCHours()).padStart(2, "0");
  const minute = String(date.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${date.getUTCFullYear()}, ${hour}:${minute} UTC`;
}

function verdictClass(verdict) {
  if (verdict === "NEW LOW") return "verdict-new";
  if (verdict === "STRONG") return "verdict-strong";
  if (verdict === "FAIR") return "verdict-fair";
  return "verdict-routine";
}

function dealCard(deal) {
  const off = discountOf(deal);
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="category">${escape(deal.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="prices"><span class="price">${usd(deal.price)}</span>
    <s class="was">${usd(deal.was)}</s>
    <span class="off">${off}% off</span></p>
  <p class="saved">You save ${usd(savedOf(deal))}</p>
  <p><span class="verdict ${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span></p>
  <p class="note">${escape(deal.note)}</p>
  <p class="meta">Checked ${checkedLabel(deal.checked)}</p>
  <p class="actions"><a class="button" href="#/deal/${encodeURIComponent(deal.id)}">Details</a>
  <a class="store-link" href="${escape(deal.url)}" target="_blank" rel="noopener">At ${escape(deal.store)} &nearr;</a></p>
</article>`;
}

export function listPage(deals, shown, state, categories, stores) {
  const chips = ["", ...categories]
    .map(
      (name) =>
        `<button type="button" class="chip${state.category === name ? " on" : ""}" data-cat="${escape(name)}">${name === "" ? "All" : escape(name)}</button>`,
    )
    .join("");
  const storeOptions = ["", ...stores]
    .map(
      (name) =>
        `<option value="${escape(name)}"${state.store === name ? " selected" : ""}>${name === "" ? "Every store" : escape(name)}</option>`,
    )
    .join("");
  const minOptions = [0, 20, 30, 40, 50, 60]
    .map(
      (n) =>
        `<option value="${n}"${state.minOff === n ? " selected" : ""}>${n === 0 ? "Any discount" : `${n}% off or more`}</option>`,
    )
    .join("");
  const sortOptions = [
    ["best", "Best verdict first"],
    ["discount", "Biggest % off"],
    ["saving", "Biggest $ saving"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
  ]
    .map(
      ([value, label]) =>
        `<option value="${value}"${state.sort === value ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  const cards = shown.map(dealCard).join("");
  const empty =
    shown.length === 0
      ? `<p class="empty">No deal matches that search. Try a different word, or clear a filter.</p>`
      : "";
  return `<section class="intro">
  <h1>Black Friday deals, checked today</h1>
  <p>${deals.length} deals from ${stores.length} stores, every price read on 28 November 2026. A verdict on each one says honestly whether it is really a deal.</p>
</section>
<section class="controls" aria-label="Search and filter deals">
  <label class="search">Search <input id="search" type="search" value="${escape(state.q)}" placeholder="Try &ldquo;airpods&rdquo; or &ldquo;tv&rdquo;" autocomplete="off"></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="minoff">${minOptions}</select></label>
    <label>Sort by <select id="sort">${sortOptions}</select></label>
  </div>
  <p class="count"><strong>${shown.length}</strong> of ${deals.length} deals shown</p>
</section>
<section class="grid" aria-label="Deals">${cards}</section>
${empty}`;
}

export function dealPage(deal, others) {
  const off = discountOf(deal);
  const cross =
    deal.cross && deal.cross.length
      ? `<section class="compare">
  <h2>Same product, other stores</h2>
  <table>
    <thead><tr><th>Store</th><th>Price</th><th></th></tr></thead>
    <tbody>
      <tr class="here"><td>${escape(deal.store)}</td><td>${usd(deal.price)}</td><td>This deal</td></tr>
      ${deal.cross
        .map(
          (row) =>
            `<tr><td>${escape(row.store)}</td><td>${usd(row.price)}</td><td>${row.price > deal.price ? `${usd(row.price - deal.price)} more` : row.price < deal.price ? `${usd(deal.price - row.price)} less` : "Same price"}</td></tr>`,
        )
        .join("")}
    </tbody>
  </table>
  <p class="fine">Other-store prices were read in the same round of checks, 28 November 2026.</p>
</section>`
      : "";
  const more = others
    .filter((other) => other.id !== deal.id)
    .slice(0, 3)
    .map(dealCard)
    .join("");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-top"><span class="store">${escape(deal.store)}</span>
  <span class="category">${escape(deal.category)}</span></p>
  <h1>${escape(deal.title)}</h1>
  <p class="prices big"><span class="price">${usd(deal.price)}</span>
    <s class="was">${usd(deal.was)}</s>
    <span class="off">${off}% off</span></p>
  <p class="saved">You save ${usd(savedOf(deal))} against the usual price.</p>
  <p><span class="verdict ${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span></p>
  <p class="note big">${escape(deal.note)}</p>
  <p><a class="button big" href="${escape(deal.url)}" target="_blank" rel="noopener">Find it at ${escape(deal.store)} &nearr;</a></p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(deal.store)}</dd>
    <dt>Category</dt><dd>${escape(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)}</dd>
    <dt>Usual price</dt><dd>${usd(deal.was)}</dd>
    <dt>Discount</dt><dd>${off}% off, saving ${usd(savedOf(deal))}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escape(deal.source)}</dd>
  </dl>
</article>
${cross}
<section class="more">
  <h2>More in ${escape(deal.category)}</h2>
  <div class="grid">${more}</div>
</section>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
