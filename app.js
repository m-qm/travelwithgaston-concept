/* Travel with Gastón, concept v2. Static data, filtered in the browser. */

const HOTELS = [
  { id: 592,   name: "Hotel Le Royal Monceau, Raffles Paris", city: "Paris", country: "France", img: "royalmonceau", since: "1928", perks: ["Room upgrade"] },
  { id: 7027,  name: "Shangri-La Paris",                      city: "Paris", country: "France", img: "shangrila",    since: "2010", perks: ["Preferential rate", "Breakfast for two", "Hotel credit", "Room upgrade", "Early check-in"] },
  { id: 26,    name: "The Peninsula Paris",                   city: "Paris", country: "France", img: "peninsula",    since: "2014", perks: ["Hotel credit", "Breakfast for two", "Room upgrade"] },
  { id: 8065,  name: "Mandarin Oriental Lutetia, Paris",      city: "Paris", country: "France", img: "lutetia",      since: "1910", perks: ["Preferential rate", "Breakfast for two", "Early check-in"] },
  { id: 12439, name: "Hotel Costes",                          city: "Paris", country: "France", img: "costes",       since: null,   perks: ["Early check-in"] },

  { id: 440,   name: "The Beaumont Mayfair",                  city: "London", country: "United Kingdom", img: "beaumont", since: "2014", perks: ["Room upgrade", "Early check-in"] },
  { id: 436,   name: "COMO Metropolitan London",              city: "London", country: "United Kingdom", img: "como",     since: "1997", perks: ["Preferential rate", "Early check-in"] },
  { id: 445,   name: "The Connaught",                         city: "London", country: "United Kingdom", img: "connaught", since: "1815", perks: ["Room upgrade", "Breakfast for two", "Early check-in"] },
  { id: 8164,  name: "Brown's Hotel, a Rocco Forte Hotel",    city: "London", country: "United Kingdom", img: "browns",   since: "1837", perks: ["Preferential rate", "Room upgrade", "Breakfast for two", "Early check-in"] },

  { id: 257,   name: "Armani Hotel Milano",                   city: "Milan", country: "Italy", img: "armani",          since: "2011", perks: ["Room upgrade", "Breakfast for two", "Hotel credit", "Early check-in"] },
  { id: 260,   name: "Palazzo Parigi Hotel & Grand Spa",      city: "Milan", country: "Italy", img: "palazzoparigi",   since: "2013", perks: ["Preferential rate"] },

  { id: 6089,  name: "Baccarat Hotel New York",               city: "New York", country: "United States", img: "baccarat", since: "2015", perks: ["Preferential rate", "Room upgrade", "Early check-in"] },
  { id: 8513,  name: "Ibiza Gran Hotel",                      city: "Ibiza", country: "Spain", img: "ibizagran",        since: "2008", perks: ["Preferential rate", "Breakfast for two", "Early check-in"] },
  { id: 42,    name: "Hotel Hermitage Monte-Carlo",           city: "Monte Carlo", country: "Monaco", img: "hermitage",  since: "1864", perks: ["Room upgrade", "Breakfast for two", "Early check-in"] },
  { id: 30,    name: "The Norman Tel Aviv",                   city: "Tel Aviv", country: "Israel", img: "norman",         since: "2014", perks: ["Preferential rate", "Breakfast for two", "Early check-in"] }
];

const CITIES = ["Paris", "London", "Milan", "New York", "Ibiza", "Monte Carlo", "Tel Aviv"];

const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const norm = (s) => fold(s).replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

/* The site is in English; people type in Spanish. Accept both. */
const ALIASES = {
  "Paris": ["paris", "parís"],
  "London": ["london", "londres"],
  "Milan": ["milan", "milán", "milano"],
  "New York": ["new york", "nueva york", "nyc"],
  "Ibiza": ["ibiza", "eivissa"],
  "Monte Carlo": ["monte carlo", "montecarlo", "monaco", "mónaco"],
  "Tel Aviv": ["tel aviv", "telaviv"]
};
const searchable = (h) => norm([h.name, h.country].concat(ALIASES[h.city] || [h.city]).join(" "));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- bar shadow ---------- */
const bar = document.querySelector(".bar");
if (bar) {
  const onScroll = () => bar.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- home: search hands over to the hotels page ---------- */
const homeForm = document.getElementById("hero-search");
if (homeForm) {
  homeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = document.getElementById("q").value.trim();
    window.location.href = "hotels.html" + (v ? "?q=" + encodeURIComponent(v) : "");
  });
}

/* ---------- hotels page ---------- */
const grid = document.getElementById("grid");
if (grid) {
  const input = document.getElementById("q");
  const chips = document.getElementById("chips");
  const countEl = document.getElementById("count");
  const emptyEl = document.getElementById("empty");
  const head = document.getElementById("results-head");

  CITIES.forEach((city) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.dataset.city = city;
    b.textContent = city;
    b.setAttribute("aria-pressed", "false");
    chips.appendChild(b);
  });

  function card(h) {
    const li = document.createElement("li");
    li.className = "card";
    const a = document.createElement("a");
    a.href = "https://travelwithgaston.com/hotels/" + h.id;
    a.rel = "noopener";
    a.innerHTML =
      '<div class="card-img"><img src="img/' + h.img + '.webp" width="900" height="675" loading="lazy" decoding="async" alt="' + esc(h.name) + '"></div>' +
      '<p class="card-city">' + esc(h.city) + ", " + esc(h.country) + "</p>" +
      '<h3 class="card-name">' + esc(h.name) + "</h3>" +
      '<p class="card-perks">' + h.perks.slice(0, 3).map(esc).join(" · ") + "</p>" +
      (h.since ? '<p class="card-since">Open since ' + h.since + "</p>" : "");
    li.appendChild(a);
    return li;
  }

  const io = (!reduced && "IntersectionObserver" in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -6% 0px" })
    : null;

  function render(list, query) {
    grid.textContent = "";
    const frag = document.createDocumentFragment();
    list.forEach((h) => frag.appendChild(card(h)));
    grid.appendChild(frag);

    const cards = grid.querySelectorAll(".card");
    if (io) {
      cards.forEach((c) => { c.classList.add("will-reveal"); io.observe(c); });
      setTimeout(() => cards.forEach((c) => c.classList.add("in")), 1400);
    }

    countEl.textContent = list.length === 1 ? "1 hotel" : list.length + " hotels";
    emptyEl.hidden = list.length > 0;
    if (!list.length) {
      emptyEl.innerHTML =
        "<h3>Nothing in " + esc(query) + " yet.</h3>" +
        "<p>Gonzalo works with fifteen hotels and adds them by hand. Tell him where you are going and he will say what he has nearby, or find you something that is not on this page.</p>" +
        '<a class="btn btn-ghost" href="membership.html">Ask for a recommendation</a>';
    }
  }

  function revealAnchor() {
    const first = grid.querySelector(".card");
    if (first) return first;
    if (!emptyEl.hidden) return emptyEl;
    return head;
  }

  function reveal() {
    if (!head) return;
    const anchor = revealAnchor();
    if (!anchor) return;
    const barEl = document.querySelector(".bar");
    const toolbarEl = document.querySelector(".toolbar");
    const guard = (barEl ? barEl.offsetHeight : 64) + (toolbarEl ? toolbarEl.offsetHeight : 0) + 16;
    const rect = anchor.getBoundingClientRect();
    const vh = window.innerHeight;
    // The first result is already whole on screen: leave the page exactly where it is.
    if (rect.top >= guard && rect.bottom <= vh - 8) return;
    // It sits above the sticky header, so the reader has already gone past it.
    // Never pull the page back up.
    if (rect.top < guard) return;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    const target = Math.min(rect.top + window.scrollY - guard, maxScroll);
    if (target <= window.scrollY + 2) return;
    window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
  }


  let scrollTimer = null;

  function apply(raw, opts) {
    const q = (raw || "").trim();
    const needle = norm(q);
    const list = needle ? HOTELS.filter((h) => searchable(h).includes(needle)) : HOTELS;
    render(list, q || "this city");
    chips.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(needle !== "" && norm(b.dataset.city) === needle));
    });
    if (opts && opts.reveal) {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(reveal, opts.immediate ? 0 : 420);
    }
  }

  input.addEventListener("input", () => apply(input.value, { reveal: true }));

  chips.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-city]");
    if (!b) return;
    const same = norm(b.dataset.city) === norm(input.value.trim());
    input.value = same ? "" : b.dataset.city;
    apply(input.value, { reveal: true, immediate: true });
  });

  const params = new URLSearchParams(window.location.search);
  const initial = params.get("q") || params.get("city") || "";
  input.value = initial;
  apply(initial);
}
