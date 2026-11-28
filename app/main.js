// Friday Lantern in the browser: two pages on hash routes, and the list
// state lives in the address bar so any filtered view can be shared.
//
//   #/                          the deal board
//   #/?q=airpods&cat=Audio     the board, searched and filtered
//   #/deal/<id>                one deal, with its cross-store prices
//
// window.__shotReady is false while a page is being drawn and true once
// it is on screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import {
  categoriesOf,
  hashFromState,
  pickDeals,
  stateFromHash,
  storesOf,
} from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");
const categories = categoriesOf(deals);
const stores = storesOf(deals);

function sameCategory(deal) {
  return pickDeals(
    deals.filter((other) => other.category === deal.category),
    { q: "", category: "", store: "", minOff: 0, sort: "best" },
  );
}

function draw() {
  window.__shotReady = false;
  const detail = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (detail) {
    const found = deals.find((d) => d.id === decodeURIComponent(detail[1]));
    document.title = found
      ? `${found.title} | Friday Lantern`
      : "Not found | Friday Lantern";
    app.innerHTML = found ? dealPage(found, sameCategory(found)) : missingPage();
  } else {
    const state = stateFromHash(location.hash);
    const shown = pickDeals(deals, state);
    document.title = "Friday Lantern — Black Friday deals, checked today";
    app.innerHTML = listPage(deals, shown, state, categories, stores);
    wireControls(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wireControls(state) {
  const search = document.getElementById("search");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");

  // Typing searches at once; the other controls re-render on change.
  // Every change rewrites the address bar, so the view stays shareable.
  search.addEventListener("input", () => {
    state.q = search.value;
    location.hash = hashFromState(state);
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    location.hash = hashFromState(state);
  });
  minoff.addEventListener("change", () => {
    state.minOff = Number(minoff.value) || 0;
    location.hash = hashFromState(state);
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    location.hash = hashFromState(state);
  });
  for (const chip of app.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat || "";
      location.hash = hashFromState(state);
    });
  }
}

window.addEventListener("hashchange", draw);
draw();
