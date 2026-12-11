/* ==========================================================
   ✏️  EDIT ME — your details live here
   Anything left empty ("") is filled in from your GitHub profile.
   ========================================================== */
const CONFIG = {
  githubUsername: "Vartanus101",
  name: "",                 // e.g. "Alex Green"  (empty = GitHub name)
  role: "Software Developer",
  bio: "",                  // short line under your name (empty = GitHub bio)
  about:
    "I'm a developer who enjoys turning ideas into clean, useful software. I like learning new tools, building projects end to end, and writing code that is easy for the next person to read. Below you'll find what I've been growing lately.",
  skills: ["JavaScript", "Python", "HTML & CSS", "Git", "React", "Node.js", "SQL"],
  email: "",                // e.g. "you@example.com"
  linkedin: "",             // e.g. "https://linkedin.com/in/you"
  cvFile: "cv/cv.pdf",      // put your CV here
  pinnedRepos: [],          // optional: repo names to show first, e.g. ["my-app", "cool-tool"]
  maxProjects: 9,
};

/* ========================================================== */

const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

const LANG_COLORS = {
  JavaScript: "#e0b93b", TypeScript: "#3a78c2", Python: "#3e7bb0", HTML: "#d4643a", CSS: "#6a4fa0",
  Java: "#b07219", "C++": "#e45a8a", C: "#6b6b6b", "C#": "#2f8f3f", Go: "#2aa7c9", Rust: "#b7714b",
  PHP: "#6f73a8", Ruby: "#a8332a", Kotlin: "#a97bff", Swift: "#e5603b", Shell: "#6fa24e",
  Jupyter: "#d97a2b", "Jupyter Notebook": "#d97a2b", Vue: "#41a873", Dart: "#00a4b4", Lua: "#203a8a",
};
const LEAF_GREENS = ["#2f5d3a", "#3b6e44", "#4f8a52", "#5f9a5c", "#6f9f6a", "#86ad7c", "#9bb79a"];

/* ---------------- Botanical background ---------------- */
function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

// A single leaf pointing "up" (towards -y) from origin.
function leafPath(len, w, tipCurl = 0) {
  return `M0 0 C ${w} ${-len * 0.22}, ${w * 0.9 + tipCurl} ${-len * 0.72}, ${tipCurl} ${-len} C ${-w * 0.9 + tipCurl} ${-len * 0.72}, ${-w} ${-len * 0.22}, 0 0 Z`;
}

function drawLeaf(parent, x, y, angle, len, w, color, delay, veins = false) {
  const outer = el("g", { transform: `translate(${x} ${y}) rotate(${angle})` }, parent);
  const g = el("g", { class: reduceMotion ? "" : "leaf-pop", style: `--gdelay:${delay}s` }, outer);
  el("path", { d: leafPath(len, w, rand(-w * 0.2, w * 0.2)), fill: color }, g);
  el("path", { d: `M0 0 Q ${rand(-1, 1)} ${-len * 0.5} 0 ${-len * 0.92}`, stroke: "rgba(244,240,228,.45)", "stroke-width": Math.max(0.8, len / 60), fill: "none" }, g);
  if (veins) {
    for (let i = 1; i <= 4; i++) {
      const t = -len * (0.15 + i * 0.16), vw = w * (0.75 - i * 0.08);
      el("path", { d: `M0 ${t} Q ${vw * 0.5} ${t - len * 0.04} ${vw} ${t - len * 0.12} M0 ${t} Q ${-vw * 0.5} ${t - len * 0.04} ${-vw} ${t - len * 0.12}`, stroke: "rgba(244,240,228,.3)", "stroke-width": 1, fill: "none" }, g);
    }
  }
  return outer;
}

function stemPath(parent, d, color, width, delay) {
  const p = el("path", { d, stroke: color, "stroke-width": width, fill: "none", "stroke-linecap": "round" }, parent);
  if (!reduceMotion) {
    const len = p.getTotalLength();
    p.setAttribute("stroke-dasharray", len);
    p.setAttribute("class", "grow-in");
    p.setAttribute("style", `--len:${len};--gdelay:${delay}s`);
  }
  return p;
}

function swayGroup(parent, type, amp) {
  return el("g", { class: `sway ${type}`, style: `--dur:${rand(5, 9).toFixed(1)}s;--delay:${rand(-6, 0).toFixed(1)}s;--amp:${amp}deg` }, parent);
}

// Hanging vine from the top edge
function vine(svg, x, length, scale = 1, baseDelay = 0) {
  const g = swayGroup(svg, "hang", rand(1.2, 2.5));
  const d1 = rand(-60, 60), d2 = rand(-60, 60), d3 = rand(-40, 40);
  const d = `M${x} 0 C ${x + d1} ${length * 0.33}, ${x + d2} ${length * 0.66}, ${x + d3} ${length}`;
  const stem = stemPath(g, d, "#3b5e40", 1.6 * scale, baseDelay);
  const total = stem.getTotalLength();
  const step = 26 * scale;
  let side = 1;
  for (let s = 14; s < total; s += step * rand(0.8, 1.2)) {
    const pt = stem.getPointAtLength(s);
    const t = s / total;
    const size = (18 + 22 * Math.sin(Math.PI * Math.min(1, t * 1.3))) * scale;
    const angle = 180 + side * rand(45, 75);
    drawLeaf(g, pt.x, pt.y, angle, size, size * 0.42, LEAF_GREENS[Math.floor(rand(0, LEAF_GREENS.length))], baseDelay + t * 1.6);
    side *= -1;
  }
}

// Fern growing from the bottom edge
function fern(svg, x, H, height, lean, scale = 1, baseDelay = 0) {
  const g = swayGroup(svg, "grow", rand(1, 2.2));
  const tipX = x + lean, tipY = H - height;
  const d = `M${x} ${H + 10} C ${x + lean * 0.1} ${H - height * 0.4}, ${x + lean * 0.6} ${H - height * 0.8}, ${tipX} ${tipY}`;
  const stem = stemPath(g, d, "#2f5d3a", 2.2 * scale, baseDelay);
  const total = stem.getTotalLength();
  const color = LEAF_GREENS[Math.floor(rand(0, 4))];
  for (let s = total * 0.08; s < total; s += 11 * scale) {
    const a = stem.getPointAtLength(s), b = stem.getPointAtLength(Math.min(total, s + 1));
    const stemAngle = (Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI;
    const t = s / total;
    const size = (8 + 34 * Math.sin(Math.PI * (0.15 + t * 0.85))) * scale * (1 - t * 0.55);
    drawLeaf(g, a.x, a.y, stemAngle + 68, size, size * 0.28, color, baseDelay + t * 1.4);
    drawLeaf(g, a.x, a.y, stemAngle - 68, size, size * 0.28, color, baseDelay + t * 1.4);
  }
}

// Big broad leaves (monstera/philodendron feel) bursting from a corner
function bigLeafCluster(svg, x, y, dir, count, scale = 1, baseDelay = 0) {
  for (let i = 0; i < count; i++) {
    const g = swayGroup(svg, "grow", rand(0.8, 1.6));
    const angle = dir * rand(10, 75) + rand(-8, 8);
    const len = rand(150, 260) * scale;
    const rad = (angle * Math.PI) / 180;
    const ex = x + Math.sin(rad) * len * 0.55, ey = y - Math.cos(rad) * len * 0.55;
    stemPath(g, `M${x} ${y} Q ${(x + ex) / 2 + dir * 12} ${(y + ey) / 2} ${ex} ${ey}`, "#3b5e40", 3 * scale, baseDelay + i * 0.15);
    drawLeaf(g, ex, ey, angle, len * 0.75, len * 0.32, LEAF_GREENS[i % 3], baseDelay + 0.6 + i * 0.15, true);
  }
}

function buildGarden() {
  const W = window.innerWidth + 80, H = window.innerHeight + 80;
  const back = $("#garden-back"), front = $("#garden-front");
  [back, front].forEach((s) => { s.innerHTML = ""; s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.setAttribute("preserveAspectRatio", "none"); });
  const small = W < 760;
  const k = small ? 0.65 : 1;

  // back layer — soft, large, depth
  bigLeafCluster(back, W * 0.98, H + 20, -1, 5, 1.3 * k, 0);
  bigLeafCluster(back, W * 0.02, H + 20, 1, 4, 1.2 * k, 0.2);
  vine(back, W * 0.32, H * 0.45, 1.1 * k, 0.4);
  vine(back, W * 0.7, H * 0.35, 1 * k, 0.6);
  fern(back, W * 0.5, H, H * 0.35, rand(-80, 80), 1.1 * k, 0.5);

  // front layer — crisp details at the edges
  vine(front, W * 0.04, H * 0.62, 1 * k, 0.2);
  vine(front, W * 0.11, H * 0.38, 0.85 * k, 0.5);
  vine(front, W * 0.9, H * 0.55, 1 * k, 0.3);
  vine(front, W * 0.96, H * 0.8, 0.9 * k, 0.1);
  fern(front, W * 0.06, H, H * 0.42, 120 * k, 1 * k, 0.3);
  fern(front, W * 0.14, H, H * 0.3, 60 * k, 0.8 * k, 0.6);
  fern(front, W * 0.92, H, H * 0.46, -140 * k, 1 * k, 0.4);
  fern(front, W * 0.84, H, H * 0.28, -50 * k, 0.75 * k, 0.7);
  bigLeafCluster(front, -10, H + 30, 1, 3, 0.9 * k, 0.8);
  bigLeafCluster(front, W + 10, H + 30, -1, 3, 0.9 * k, 0.9);
}

function buildWreath() {
  const svg = $(".avatar-wreath");
  const cx = 100, cy = 100, r = 86;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 360;
    if (a > 150 && a < 210) continue; // little gap at the bottom
    const rad = (a * Math.PI) / 180;
    const x = cx + Math.sin(rad) * r, y = cy - Math.cos(rad) * r;
    drawLeaf(svg, x, y, a + (i % 2 ? 70 : 110), rand(13, 18), 5, LEAF_GREENS[i % 5], 0.3 + i * 0.04);
  }
  el("circle", { cx, cy, r, fill: "none", stroke: "#3b5e40", "stroke-width": 1.2, "stroke-dasharray": "2 5" }, svg);
}

function fallingLeaves() {
  if (reduceMotion) return;
  const box = $("#falling-leaves");
  const spawn = () => {
    if (document.hidden || box.childElementCount > 10) return;
    const d = document.createElement("div");
    d.className = "fall";
    const size = rand(14, 26);
    d.style.cssText = `left:${rand(0, 100)}vw;width:${size}px;height:${size}px;--fdur:${rand(12, 20)}s;--sdur:${rand(2.5, 5)}s;--drift:${rand(-160, 160)}px`;
    const c = LEAF_GREENS[Math.floor(rand(2, LEAF_GREENS.length))];
    d.innerHTML = `<svg viewBox="-20 -40 40 42"><path d="${leafPath(38, 14)}" fill="${c}"/><path d="M0 0 L0 -34" stroke="rgba(244,240,228,.5)" stroke-width="1.2"/></svg>`;
    box.appendChild(d);
    d.addEventListener("animationend", (e) => { if (e.animationName === "fall") d.remove(); });
  };
  for (let i = 0; i < 3; i++) setTimeout(spawn, i * 900);
  setInterval(spawn, 2600);
}

function parallax() {
  if (reduceMotion) return;
  const back = $("#garden-back"), front = $("#garden-front");
  let mx = 0, my = 0, sy = 0, ticking = false;
  const update = () => {
    back.style.transform = `translate(${mx * 10}px, ${my * 8 - sy * 0.03}px)`;
    front.style.transform = `translate(${mx * -18}px, ${my * -12 - sy * 0.06}px)`;
    ticking = false;
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("mousemove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; req(); });
  window.addEventListener("scroll", () => { sy = Math.min(scrollY, 1200); req(); }, { passive: true });
}

/* ---------------- GitHub ---------------- */
const icons = {
  star: '<svg width="14" height="14" viewBox="0 0 16 16" style="vertical-align:-2px"><path fill="currentColor" d="M8 .25a.75.75 0 01.67.42l1.88 3.81 4.2.61a.75.75 0 01.42 1.28l-3.04 2.96.72 4.19a.75.75 0 01-1.09.79L8 12.33l-3.76 1.98a.75.75 0 01-1.09-.79l.72-4.19L.83 6.37a.75.75 0 01.42-1.28l4.2-.61L7.33.67A.75.75 0 018 .25z"/></svg>',
  fork: '<svg width="14" height="14" viewBox="0 0 16 16" style="vertical-align:-2px"><path fill="currentColor" d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.12a2.25 2.25 0 10-1.5 0v.88A2.25 2.25 0 005.75 8.5h1.5v2.13a2.25 2.25 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.88a2.25 2.25 0 10-1.5 0v.88a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.88zM12.5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM8 13.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"/></svg>',
  repo: '<svg width="18" height="18" viewBox="0 0 16 16"><path fill="currentColor" d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 010-1.5h1.75v-2h-8a1 1 0 00-.71 1.71.75.75 0 01-1.06 1.06A2.49 2.49 0 012 11.5v-9zm10.5-1h-8a1 1 0 00-1 1v6.71A2.49 2.49 0 014.5 9h8V1.5z"/></svg>',
  ext: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M8 7h9v9"/></svg>',
};

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const prettyName = (n) => n.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

async function cachedFetch(url) {
  const key = "gh:" + url;
  try {
    const hit = JSON.parse(sessionStorage.getItem(key) || "null");
    if (hit && Date.now() - hit.t < 10 * 60 * 1000) return hit.d;
  } catch {}
  const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(res.status === 403 ? "GitHub rate limit reached, try again in a few minutes." : `GitHub returned ${res.status}`);
  const d = await res.json();
  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
  return d;
}

function animateNumber(node, to) {
  if (reduceMotion) { node.textContent = to; return; }
  const start = performance.now(), dur = 1400;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    node.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

let allRepos = [];
function renderProjects(filter = "All") {
  const grid = $("#projects-grid");
  const list = allRepos.filter((r) => filter === "All" || r.language === filter).slice(0, CONFIG.maxProjects);
  if (!list.length) { grid.innerHTML = `<div class="notice glass">No public projects here yet. New growth coming soon 🌱</div>`; return; }
  grid.innerHTML = list.map((r) => `
    <a class="project glass reveal" href="${esc(r.html_url)}" target="_blank" rel="noopener">
      <div class="project-top">
        <span class="project-icon">${icons.repo}</span>
        ${r.homepage ? `<span class="muted" title="Has live demo">${icons.ext}</span>` : ""}
      </div>
      <h3>${esc(prettyName(r.name))}</h3>
      <p>${esc(r.description || "A project in progress, more details on GitHub.")}</p>
      ${r.topics && r.topics.length ? `<div class="topics">${r.topics.slice(0, 4).map((t) => `<span class="topic">${esc(t)}</span>`).join("")}</div>` : ""}
      <div class="project-meta">
        ${r.language ? `<span><span class="lang-dot" style="background:${LANG_COLORS[r.language] || "#7a8f7c"}"></span>${esc(r.language)}</span>` : ""}
        <span>${icons.star} ${r.stargazers_count}</span>
        <span>${icons.fork} ${r.forks_count}</span>
        <span>Updated ${new Date(r.pushed_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</span>
      </div>
    </a>`).join("");
  observeReveals();
}

function renderFilters() {
  const langs = [...new Set(allRepos.map((r) => r.language).filter(Boolean))];
  if (langs.length < 2) return;
  const box = $("#filters");
  box.innerHTML = ["All", ...langs].map((l, i) => `<button class="filter${i === 0 ? " active" : ""}" data-lang="${esc(l)}">${esc(l)}</button>`).join("");
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    box.querySelectorAll(".filter").forEach((x) => x.classList.toggle("active", x === b));
    renderProjects(b.dataset.lang);
  });
}

async function loadGitHub() {
  const u = CONFIG.githubUsername;
  const profileUrl = `https://github.com/${u}`;
  $("#github-link").href = profileUrl;
  $("#all-repos-link").href = `${profileUrl}?tab=repositories`;
  $("#avatar").src = `https://github.com/${u}.png?size=300`;

  try {
    const user = await cachedFetch(`https://api.github.com/users/${u}`);
    const name = CONFIG.name || user.name || user.login;
    $("#hero-name").textContent = name;
    $("#brand-name").textContent = name;
    document.title = `${name} · Portfolio`;
    $("#hero-bio").textContent = CONFIG.bio || user.bio || "Building things on the web, one commit at a time.";
    if (user.avatar_url) $("#avatar").src = user.avatar_url;
    animateNumber($("#stat-repos"), user.public_repos);
    animateNumber($("#stat-followers"), user.followers);
    animateNumber($("#stat-years"), Math.max(1, new Date().getFullYear() - new Date(user.created_at).getFullYear()));
    if (!CONFIG.email && user.email) CONFIG.email = user.email;
    renderContacts(user);
  } catch (err) {
    $("#hero-name").textContent = CONFIG.name || u;
    $("#hero-bio").textContent = CONFIG.bio;
    renderContacts({});
  }

  try {
    const repos = await cachedFetch(`https://api.github.com/users/${u}/repos?per_page=100&sort=pushed`);
    const pinned = CONFIG.pinnedRepos.map((n) => n.toLowerCase());
    allRepos = repos
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${u}`.toLowerCase())
      .sort((a, b) => {
        const pa = pinned.indexOf(a.name.toLowerCase()), pb = pinned.indexOf(b.name.toLowerCase());
        if (pa !== pb) return (pa === -1 ? 999 : pa) - (pb === -1 ? 999 : pb);
        return b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at);
      });
    animateNumber($("#stat-stars"), repos.reduce((s, r) => s + r.stargazers_count, 0));
    renderFilters();
    renderProjects();
  } catch (err) {
    $("#projects-grid").innerHTML = `<div class="notice glass">Couldn't load projects right now (${esc(err.message)}).<br/>You can still browse them <a href="${profileUrl}?tab=repositories" target="_blank" rel="noopener">on GitHub</a>.</div>`;
  }
}

function renderContacts(user) {
  const links = [];
  if (CONFIG.email) links.push(`<a class="btn primary" href="mailto:${esc(CONFIG.email)}">✉ ${esc(CONFIG.email)}</a>`);
  links.push(`<a class="btn ghost" href="https://github.com/${esc(CONFIG.githubUsername)}" target="_blank" rel="noopener">GitHub</a>`);
  if (CONFIG.linkedin) links.push(`<a class="btn ghost" href="${esc(CONFIG.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
  if (user.blog) links.push(`<a class="btn ghost" href="${esc(user.blog.startsWith("http") ? user.blog : "https://" + user.blog)}" target="_blank" rel="noopener">Website</a>`);
  if (user.twitter_username) links.push(`<a class="btn ghost" href="https://x.com/${esc(user.twitter_username)}" target="_blank" rel="noopener">X / Twitter</a>`);
  links.push(`<a class="btn ghost" href="${esc(CONFIG.cvFile)}" download>Download CV</a>`);
  $("#contact-links").innerHTML = links.join("");
}

/* ---------------- CV ---------------- */
async function setupCV() {
  const f = CONFIG.cvFile;
  $("#cv-object").setAttribute("data", f);
  $("#cv-open").href = f;
  $("#cv-download").href = f;
  // When served over http(s) we can check whether the CV exists yet.
  if (location.protocol.startsWith("http")) {
    try {
      const r = await fetch(f, { method: "HEAD" });
      const type = r.headers.get("content-type") || "";
      if (!r.ok || !type.includes("pdf")) markCvEmpty();
    } catch { markCvEmpty(); }
  }
}
function markCvEmpty() {
  const frame = $("#cv-frame");
  frame.classList.add("empty");
  frame.innerHTML = `<div class="cv-empty"><div class="cv-empty-icon">🌱</div><p><strong>Your CV will grow here.</strong></p><p class="muted">Put your PDF at <code>${esc(CONFIG.cvFile)}</code> and refresh.</p></div>`;
  ["#cv-open", "#cv-download"].forEach((s) => { $(s).style.opacity = ".45"; $(s).style.pointerEvents = "none"; });
}

/* ---------------- UI ---------------- */
let revealObserver;
function observeReveals() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 });
  }
  document.querySelectorAll(".reveal:not(.in)").forEach((n, i) => {
    n.style.transitionDelay = `${Math.min(i, 6) * 60}ms`;
    revealObserver.observe(n);
  });
}

function activeNav() {
  const links = [...document.querySelectorAll(".nav nav a")];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach((s) => obs.observe(s));
}

function init() {
  $("#hero-role").textContent = CONFIG.role;
  $("#about-text").textContent = CONFIG.about;
  $("#skills").innerHTML = CONFIG.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("");
  $("#year").textContent = new Date().getFullYear();

  buildGarden();
  buildWreath();
  fallingLeaves();
  parallax();
  observeReveals();
  activeNav();
  setupCV();
  loadGitHub();

  let lastW = innerWidth, t;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => { if (Math.abs(innerWidth - lastW) > 60) { lastW = innerWidth; buildGarden(); } }, 250);
  });
}

document.addEventListener("DOMContentLoaded", init);
