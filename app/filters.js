// Choosing which deals to show, and in what order. Pure functions only:
// they take the deal list and a small state object, and return a new list.
// Nothing here touches the page, so the list view and the detail page's
// "more in this category" both use the same rules.

export const VERDICT_ORDER = ["NEW LOW", "STRONG", "FAIR", "ROUTINE"];

export function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function verdictRank(deal) {
  const at = VERDICT_ORDER.indexOf(deal.verdict);
  return at === -1 ? VERDICT_ORDER.length : at;
}

export function categoriesOf(deals) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal.category)) seen.push(deal.category);
  }
  return seen;
}

export function storesOf(deals) {
  const seen = [];
  for (const deal of deals) {
    if (!seen.includes(deal.store)) seen.push(deal.store);
  }
  return seen.sort();
}

// state: { q, category, store, minOff, sort }
//   q        free text, matched against title, store and category
//   category one category name, or "" for all
//   store    one store name, or "" for all
//   minOff   smallest discount to keep, as a number (0 = any)
//   sort     "best" | "discount" | "saving" | "price-low" | "price-high"
export function pickDeals(deals, state) {
  const needle = (state.q || "").trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (needle) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (state.minOff && discountOf(deal) < state.minOff) return false;
    return true;
  });

  const by = state.sort || "best";
  const ranked = [...kept];
  if (by === "discount") {
    ranked.sort((a, b) => discountOf(b) - discountOf(a) || a.price - b.price);
  } else if (by === "saving") {
    ranked.sort((a, b) => savedOf(b) - savedOf(a));
  } else if (by === "price-low") {
    ranked.sort((a, b) => a.price - b.price);
  } else if (by === "price-high") {
    ranked.sort((a, b) => b.price - a.price);
  } else {
    // "best": the honest verdict first, then the deepest cut, then price.
    ranked.sort(
      (a, b) =>
        verdictRank(a) - verdictRank(b) ||
        discountOf(b) - discountOf(a) ||
        a.price - b.price,
    );
  }
  return ranked;
}

// Read the list state back out of the address bar, so a filtered view
// (and a screenshot of one) has an address of its own:
//   #/?q=airpods&cat=Audio&store=Amazon&min=40&sort=discount
export function stateFromHash(hash) {
  const state = { q: "", category: "", store: "", minOff: 0, sort: "best" };
  const query = hash.split("?")[1];
  if (!query) return state;
  for (const pair of query.split("&")) {
    const [key, value] = pair.split("=");
    if (value === undefined) continue;
    const text = decodeURIComponent(value.replace(/\+/g, " "));
    if (key === "q") state.q = text;
    if (key === "cat") state.category = text;
    if (key === "store") state.store = text;
    if (key === "min") state.minOff = Number(text) || 0;
    if (key === "sort") state.sort = text;
  }
  return state;
}

export function hashFromState(state) {
  const parts = [];
  if (state.q) parts.push(`q=${encodeURIComponent(state.q)}`);
  if (state.category) parts.push(`cat=${encodeURIComponent(state.category)}`);
  if (state.store) parts.push(`store=${encodeURIComponent(state.store)}`);
  if (state.minOff) parts.push(`min=${state.minOff}`);
  if (state.sort && state.sort !== "best") parts.push(`sort=${state.sort}`);
  return `#/${parts.length ? `?${parts.join("&")}` : ""}`;
}
