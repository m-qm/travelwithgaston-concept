/* Concept page: one static list, filtered in the browser. No API, no framework. */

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

const grid = document.getElementById("grid");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const input = document.getElementById("q");
const clearBtn = document.getElementById("clear");
const chips = document.getElementById("chips");
const bar = document.getElementById("bar");
const section = document.getElementById("collection");

const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function haystack(h) {
  return fold([h.name, h.city, h.country, ...h.perks].join(" "));
}

function card(h) {
  const li = document.createElement("li");
  li.className = "card";
  const a = document.createElement("a");
  a.href = "https://travelwithgaston.com/hotels/" + h.id;
  a.rel = "noopener";
  a.innerHTML =
    '<div class="card-img"><img src="img/' + h.img + '.webp" width="900" height="675" loading="lazy" decoding="async" alt="' + h.name.replace(/"/g, "&quot;") + '"></div>' +
    '<p class="card-city">' + h.city + ", " + h.country + "</p>" +
    '<h3 class="card-name">' + h.name + "</h3>" +
    '<p class="card-perks">' + h.perks.slice(0,3).join(" · ") + "</p>" +
    (h.since ? '<p class="card-since">Open since ' + h.since + "</p>" : "");
  li.appendChild(a);
  return li;
}

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    emptyEl.innerHTML = "<strong>Nothing in " + query.replace(/[<>&]/g, "") + " yet.</strong> " +
      "Gonzalo works with fifteen hotels and adds them by hand. Tell him where you are going and he will say what he has nearby, or find you something that is not on this page.";
  }
}

let scrollTimer = null;

/* After a search the results sit below the fold: take the page there, smoothly,
   and leave the section heading clear of the fixed bar. */
function revealResults() {
  const heading = section.querySelector("h2");
  const top = heading.getBoundingClientRect().top + window.scrollY - 84;
  if (window.scrollY >= top - 60) return;
  window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
}

function apply(raw, opts) {
  const q = raw.trim();
  const needle = fold(q);
  const list = needle ? HOTELS.filter((h) => haystack(h).includes(needle)) : HOTELS;
  render(list, q || "this city");
  clearBtn.hidden = q.length === 0;
  chips.querySelectorAll("button").forEach((b) => {
    b.setAttribute("aria-pressed", String(needle !== "" && fold(b.dataset.city).startsWith(needle)));
  });

  if (opts && opts.reveal) {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(revealResults, opts.immediate ? 0 : 420);
  }
}

input.addEventListener("input", () => apply(input.value, { reveal: true }));
clearBtn.addEventListener("click", () => { input.value = ""; apply(""); input.focus(); });

chips.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-city]");
  if (!b) return;
  const same = fold(b.dataset.city) === fold(input.value.trim());
  input.value = same ? "" : b.dataset.city;
  apply(input.value, { reveal: true, immediate: true });
});

const onScroll = () => { bar.classList.toggle("solid", window.scrollY > 40); };
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

apply("");
