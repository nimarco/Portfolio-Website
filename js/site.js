/*
  Site engine for the portfolio.
  PAGES is the single source of truth: the top navigation, the home page points
  table, each page title, and prev/next links all read it.
  To change a title, point value, or order, edit it here only.
*/

// Set to false before submitting. Hides the status column and the draft banner.
const DRAFT = false;

// status: "ready" | "partial" | "todo"
// counted: true if the item is part of the 100-point total
const PAGES = [
  { id: "home", file: "index.html", title: "Overview", nav: "Overview", section: "start", points: null, counted: false, status: "ready" },
  { id: "resume", file: "resume.html", title: "Resume", nav: "Resume", section: "core", points: "Required", counted: false, status: "ready" },
  { id: "purpose", file: "purpose.html", title: "Purpose Essay", nav: "Purpose", section: "core", points: 15, counted: true, status: "ready" },
  { id: "soi", file: "statement-of-interest.html", title: "Statement of Interest", nav: "Interest", section: "core", points: 10, counted: true, status: "ready" },
  { id: "swot", file: "swot.html", title: "Self-SWOT", nav: "SWOT", section: "core", points: 5, counted: true, status: "ready" },
  { id: "stories", file: "stories.html", title: "Core Story Set", nav: "Stories", section: "thought", points: 15, counted: true, status: "ready" },
  { id: "ai", file: "ai-project.html", title: "AI Project: BearFuel", nav: "AI Project", section: "thought", points: 20, counted: true, status: "ready" },
  { id: "podcast", file: "podcast.html", title: "Podcast Episode", nav: "Podcast", section: "thought", points: 25, counted: true, status: "ready" },
  { id: "brand", file: "brand.html", title: "Brand Style Guide", nav: "Brand", section: "core", points: 10, counted: true, status: "ready" },
  { id: "ai-use", file: "ai-use.html", title: "AI Use", nav: "AI Use", section: "disclosure", points: null, counted: false, status: "ready" },
];

const STATUS_LABEL = { ready: "Ready", partial: "In progress", todo: "To do" };

const PROFILE = {
  name: "Marco Ni",
  linkedin: "https://www.linkedin.com/in/marco-ni",
  email: "marco.n@wustl.edu",
};

/* ---------- helpers ---------- */

const el = (tag, attrs = {}, children = []) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v);
  }
  [].concat(children).forEach((c) => c !== null && c !== undefined && node.append(c));
  return node;
};

const pointsLabel = (p) =>
  p.points === null ? "" : typeof p.points === "number" ? `${p.points} pts` : p.points;
const currentId = () => document.body.dataset.page;

/* ---------- masthead ---------- */

function buildMasthead() {
  const host = document.getElementById("site-nav");
  if (!host) return;
  const here = currentId();

  const toggle = el(
    "button",
    { class: "nav-toggle", type: "button", "aria-expanded": "false", "aria-controls": "nav-menu" },
    [
      el("span", { html: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg>' }),
      el("span", { text: "Contents" }),
    ]
  );

  const tabs = el("ol", { class: "tabs", id: "nav-menu" });
  PAGES.forEach((p) => {
    const a = el("a", { href: p.file, text: p.nav });
    if (p.id === here) a.setAttribute("aria-current", "page");
    tabs.append(el("li", {}, a));
  });

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    tabs.classList.toggle("open", !open);
  });

  host.append(
    el("div", { class: "mast" }, [
      el("div", { class: "mast-top" }, [
        el("a", { href: "index.html", class: "wordmark", text: PROFILE.name }),
        toggle,
      ]),
      tabs,
    ])
  );

}

/* ---------- page header ---------- */

function buildPageHeader() {
  const host = document.getElementById("page-header");
  if (!host) return;
  const page = PAGES.find((p) => p.id === currentId());
  if (!page) return;
  host.append(el("h1", { text: host.dataset.title || page.title }));
  if (host.dataset.lede) host.append(el("p", { class: "lede", text: host.dataset.lede }));
}

/* ---------- points table (home) ---------- */

function buildPointsTable() {
  const host = document.getElementById("points-table");
  if (!host) return;
  const items = PAGES.filter((p) => p.id !== "home" && p.section !== "disclosure");
  const total = items.reduce((s, p) => s + (p.counted ? p.points : 0), 0);

  const table = el("table", { class: "points" });
  const headRow = el("tr", {}, [
    el("th", { scope: "col", text: "#" }),
    el("th", { scope: "col", text: "Portfolio element" }),
    el("th", { scope: "col", class: "num", text: "Points" }),
  ]);
  if (DRAFT) headRow.append(el("th", { scope: "col", class: "draft-only", text: "Status" }));
  table.append(el("thead", {}, headRow));

  const body = el("tbody");
  items.forEach((p, i) => {
    const row = el("tr", {}, [
      el("td", { class: "idx", text: String(i + 1) }),
      el("td", {}, el("a", { href: p.file, text: p.title })),
      el("td", { class: "num", text: pointsLabel(p) }),
    ]);
    if (DRAFT)
      row.append(el("td", { class: "draft-only" }, el("span", { class: `status status-${p.status}`, text: STATUS_LABEL[p.status] })));
    body.append(row);
  });
  table.append(body);
  table.append(
    el("tfoot", {}, [
      el("tr", {}, [
        el("td", {}),
        el("th", { scope: "row", text: "Total" }),
        el("td", { class: "num total", text: `${total} pts` }),
        DRAFT ? el("td", { class: "draft-only" }) : null,
      ]),
    ])
  );
  host.append(el("div", { class: "table-wrap" }, table));
}

/* ---------- prev / next ---------- */

function buildPager() {
  const host = document.getElementById("pager");
  if (!host) return;
  const i = PAGES.findIndex((p) => p.id === currentId());
  const prev = PAGES[i - 1];
  const next = PAGES[i + 1];
  const link = (p, dir) =>
    el("a", { href: p.file, class: `pager-${dir}` }, [
      el("span", { class: "pager-dir", text: dir === "prev" ? "← Previous" : "Next →" }),
      el("span", { class: "pager-title", text: p.title }),
    ]);
  host.classList.toggle("single", !prev || !next);
  if (prev) host.append(link(prev, "prev"));
  if (next) host.append(link(next, "next"));
}

/* ---------- footer ---------- */

function buildFooter() {
  const host = document.getElementById("site-footer");
  if (!host) return;
  host.append(
    el("p", { text: PROFILE.name }),
    el("p", {}, [
      el("a", { href: PROFILE.linkedin, target: "_blank", rel: "noopener", text: "LinkedIn" }),
      el("span", { text: " · " }),
      el("a", { href: `mailto:${PROFILE.email}`, text: PROFILE.email }),
    ])
  );
}

/* ---------- draft mode ---------- */

function applyDraftMode() {
  document.body.classList.toggle("is-draft", DRAFT);
  if (!DRAFT) return;
  const todos = document.querySelectorAll(".todo").length;
  document.body.prepend(
    el("div", { class: "draft-banner", role: "status" }, [
      el("strong", { text: "Draft: " }),
      el("span", {
        text: `${todos ? `${todos} open slot${todos === 1 ? "" : "s"} on this page. ` : ""}Set DRAFT = false in js/site.js before submitting.`,
      }),
    ])
  );
}

document.addEventListener("DOMContentLoaded", () => {
  buildMasthead();
  buildPageHeader();
  buildPointsTable();
  buildPager();
  buildFooter();
  applyDraftMode();
});
