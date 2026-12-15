/* Metabolic Mastery library — optional behaviour for interactive pieces. No dependencies.
   Load once at the end of <body>. Everything works by data attributes, so new markup added later works too.
   Public API: window.mm.toast({title, body, tone, timeout}), window.mm.setTheme('light'|'dark'|'system'). */
(() => {
  const d = document;
  const on = (type, sel, fn) => d.addEventListener(type, (e) => { const t = e.target.closest?.(sel); if (t) fn(e, t); });

  /* Dialogs and drawers: <button data-mm-open="id"> opens <dialog id>, [data-mm-close] closes, backdrop click closes. */
  on("click", "[data-mm-open]", (e, b) => {
    const dlg = d.getElementById(b.dataset.mmOpen);
    if (dlg?.showModal) { e.preventDefault(); dlg.showModal(); }
  });
  on("click", "[data-mm-close]", (e, b) => b.closest("dialog")?.close(b.value || ""));
  d.addEventListener("click", (e) => {
    const dlg = e.target;
    if (dlg.tagName === "DIALOG" && dlg.open && !dlg.hasAttribute("data-mm-static")) {
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    }
  });

  /* Dismissible alerts */
  on("click", "[data-mm-dismiss]", (e, b) => {
    const box = b.closest(b.dataset.mmDismiss || ".mm-alert");
    if (box) box.remove();
  });

  /* Tabs: role=tablist > role=tab[aria-controls]; arrows, Home, End. */
  const selectTab = (tab, focus) => {
    const list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach((t) => {
      const sel = t === tab;
      t.setAttribute("aria-selected", sel);
      t.tabIndex = sel ? 0 : -1;
      const p = d.getElementById(t.getAttribute("aria-controls"));
      if (p) p.hidden = !sel;
    });
    if (focus) tab.focus();
  };
  on("click", '[role="tab"]', (e, t) => { if (!t.disabled) selectTab(t); });
  on("keydown", '[role="tab"]', (e, t) => {
    const tabs = [...t.closest('[role="tablist"]').querySelectorAll('[role="tab"]:not(:disabled)')];
    const i = tabs.indexOf(t), last = tabs.length - 1;
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next !== undefined) { e.preventDefault(); selectTab(tabs[next], true); }
  });
  const initTabs = () => d.querySelectorAll('[role="tablist"]').forEach((l) => {
    const cur = l.querySelector('[role="tab"][aria-selected="true"]') || l.querySelector('[role="tab"]');
    if (cur) selectTab(cur);
  });

  /* Popovers and menus use the native popover attribute; this places them next to their button. */
  const place = (pop) => {
    const btn = d.querySelector(`[popovertarget="${pop.id}"]`);
    if (!btn) return;
    const r = btn.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    let left = pop.dataset.mmAlign === "end" ? r.right - w : r.left;
    left = Math.max(12, Math.min(left, vw - w - 12));
    let top = r.bottom + 6;
    if (top + h > vh - 12 && r.top - h - 6 > 12) top = r.top - h - 6;
    pop.style.left = left + "px"; pop.style.top = Math.max(12, top) + "px";
  };
  d.addEventListener("toggle", (e) => {
    const pop = e.target;
    if (!pop.matches?.(".mm-popover")) return;
    const btn = d.querySelector(`[popovertarget="${pop.id}"]`);
    btn?.setAttribute("aria-expanded", e.newState === "open");
    if (e.newState === "open") {
      place(pop);
      if (pop.getAttribute("role") === "menu") pop.querySelector('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    } else if (pop.getAttribute("role") === "menu" && pop.contains(d.activeElement)) btn?.focus();
  }, true);
  addEventListener("resize", () => d.querySelectorAll(".mm-popover:popover-open").forEach(place));
  addEventListener("scroll", () => d.querySelectorAll(".mm-popover:popover-open").forEach(place), true);
  on("keydown", '[role="menu"]', (e, m) => {
    const items = [...m.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])')];
    const i = items.indexOf(d.activeElement);
    const k = { ArrowDown: (i + 1) % items.length, ArrowUp: (i - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
    if (k !== undefined) { e.preventDefault(); items[k].focus(); }
    if (e.key === "Tab") m.hidePopover();
  });
  on("click", '[role="menuitem"]', (e, it) => {
    if (it.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    it.closest(".mm-popover")?.hidePopover();
  });

  /* Tooltips are CSS; Escape hides them (WCAG 1.4.13). */
  d.addEventListener("keydown", (e) => {
    if (e.key === "Escape") d.querySelectorAll(".mm-tooltip-wrap").forEach((w) => w.setAttribute("data-mm-hide", ""));
  });
  d.addEventListener("pointerover", (e) => e.target.closest?.(".mm-tooltip-wrap")?.removeAttribute("data-mm-hide"));
  d.addEventListener("focusin", (e) => e.target.closest?.(".mm-tooltip-wrap")?.removeAttribute("data-mm-hide"));

  /* Collapsing navigation: a button with data-mm-toggle toggles data-open on its target and aria-expanded on itself. */
  on("click", "[data-mm-toggle]", (e, b) => {
    const t = b.dataset.mmToggle ? d.getElementById(b.dataset.mmToggle) : b.closest(".mm-topbar, .mm-layout");
    if (!t) return;
    const open = !t.hasAttribute("data-open");
    t.toggleAttribute("data-open", open);
    (b.dataset.mmToggle ? d.querySelectorAll(`[data-mm-toggle="${b.dataset.mmToggle}"][aria-expanded]`) : [b]).forEach((x) => x.setAttribute("aria-expanded", open));
    if (open) t.querySelector(".mm-sidebar a, .mm-topbar-nav a")?.focus();
  });
  d.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    d.querySelectorAll(".mm-layout[data-open], .mm-topbar[data-open]").forEach((t) => {
      t.removeAttribute("data-open");
      const b = t.querySelector("[data-mm-toggle]"); b?.setAttribute("aria-expanded", "false"); b?.focus();
    });
  });

  /* Sortable tables: <th aria-sort="none"><button class="mm-sort">. Numbers sort as numbers. */
  on("click", ".mm-sort", (e, b) => {
    const th = b.closest("th"), table = th.closest("table"), body = table.tBodies[0];
    const idx = [...th.parentElement.children].indexOf(th);
    const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    table.querySelectorAll("th[aria-sort]").forEach((h) => h.setAttribute("aria-sort", "none"));
    th.setAttribute("aria-sort", dir);
    const val = (r) => { const c = r.children[idx]; const s = (c?.dataset.value ?? c?.textContent ?? "").trim(); const n = Number(s.replace(/[$,%\s]/g, "")); return s !== "" && !isNaN(n) ? n : s.toLowerCase(); };
    const rows = [...body.rows].filter((r) => !r.classList.contains("mm-table-empty"));
    rows.sort((a, b2) => { const x = val(a), y = val(b2); const c = x < y ? -1 : x > y ? 1 : 0; return dir === "ascending" ? c : -c; });
    rows.forEach((r) => body.appendChild(r));
  });

  /* Selectable rows: a checkbox in the row with data-mm-select toggles aria-selected on the row. */
  d.addEventListener("change", (e) => {
    const cb = e.target;
    if (cb.matches?.("[data-mm-select]")) cb.closest("tr")?.setAttribute("aria-selected", cb.checked);
    if (cb.matches?.("[data-mm-select-all]")) cb.closest("table").querySelectorAll("tbody [data-mm-select]").forEach((x) => { x.checked = cb.checked; x.closest("tr").setAttribute("aria-selected", cb.checked); });
  });

  /* Toasts */
  const region = () => d.querySelector(".mm-toasts") || d.body.appendChild(Object.assign(d.createElement("div"), { className: "mm-toasts" }));
  const toast = ({ title = "", body = "", tone = "", timeout = 5000 } = {}) => {
    const r = region();
    r.setAttribute("role", "status"); r.setAttribute("aria-live", "polite");
    const t = d.createElement("div");
    t.className = "mm-toast" + (tone ? " mm-toast-" + tone : "");
    const txt = d.createElement("div");
    const b = d.createElement("b"); b.textContent = title; txt.append(b);
    if (body) { const p = d.createElement("p"); p.textContent = body; txt.append(p); }
    const x = d.createElement("button");
    x.className = "mm-btn mm-btn-ghost mm-btn-icon"; x.type = "button"; x.setAttribute("aria-label", "Dismiss"); x.textContent = "✕";
    const close = () => { t.setAttribute("data-leaving", ""); setTimeout(() => t.remove(), 260); };
    x.onclick = close;
    t.append(txt, x); r.append(t);
    if (timeout) { let id = setTimeout(close, timeout); t.onmouseenter = () => clearTimeout(id); t.onmouseleave = () => (id = setTimeout(close, 2000)); }
    return t;
  };
  on("click", "[data-mm-toast]", (e, b) => toast({ title: b.dataset.mmToast, body: b.dataset.mmToastBody, tone: b.dataset.mmToastTone }));

  /* Theme: forced light/dark via data-theme on <html>, or follow the system. */
  const setTheme = (mode) => {
    const h = d.documentElement;
    if (mode === "light" || mode === "dark") h.setAttribute("data-theme", mode); else h.removeAttribute("data-theme");
    try { localStorage.setItem("mm-theme", mode); } catch {}
  };
  try { const saved = localStorage.getItem("mm-theme"); if (saved && saved !== "system" && !d.documentElement.hasAttribute("data-theme")) setTheme(saved); } catch {}
  on("change", "[data-mm-theme]", (e, i) => setTheme(i.value));

  window.mm = { toast, setTheme, initTabs };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", initTabs); else initTabs();
})();
