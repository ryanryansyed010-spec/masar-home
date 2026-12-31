/* ==========================================================================
   مسار هوم — منطق المتجر (vanilla JS، بدون مكتبات)
   البيانات: جوجل شيت (منتجات + إعدادات) → تعديلات لوحة الإدارة → data/products.js
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var SET = window.SITE_SETTINGS || {};
  var LOCAL = Array.isArray(window.BOOKS) ? window.BOOKS : [];

  var PER_PAGE = 24;
  var LS_CART = "mh_cart_v1";
  var LS_ADMIN = "mh_products_v1";
  var LS_CACHE = "mh_cache_v1_";

  var state = {
    items: [],
    view: [],
    page: 1,
    q: "",
    filter: "all",
    sort: "default",
    cart: {},
    source: "local"
  };

  /* ----------------------------- أيقونات الأقسام ----------------------------- */
  var CATS = {
    "مطبخ": { ic: "pot", bg: "#F8EADC", deep: "#F0D7BE", fg: "#A9541F", soft: "#FDF5EE" },
    "تنظيم": { ic: "box", bg: "#E9EFE4", deep: "#D8E3D1", fg: "#4C6B47", soft: "#F4F8F1" },
    "تنظيف": { ic: "spray", bg: "#E4EDF4", deep: "#D2E1EC", fg: "#37627F", soft: "#F1F7FB" },
    "حمام": { ic: "faucet", bg: "#E3EEEE", deep: "#CFE3E3", fg: "#2E6A6C", soft: "#F1F8F8" },
    "ديكور": { ic: "lamp", bg: "#F1E7F0", deep: "#E5D5E3", fg: "#6B4868", soft: "#FAF3F9" },
    "أدوات": { ic: "wrench", bg: "#EDE9DF", deep: "#E1DAC9", fg: "#6A5A3D", soft: "#F8F5EF" }
  };
  var CAT_ORDER = ["مطبخ", "تنظيم", "تنظيف", "حمام", "ديكور", "أدوات"];

  var ICONS = {
    pot: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h30v10a10 10 0 0 1-10 10H19a10 10 0 0 1-10-10z"/><path d="M5 18h38"/><path d="M18 12c0-3 2-3.5 2-6M28 12c0-3 2-3.5 2-6"/></svg>',
    box: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14h32v8H8z"/><path d="M11 22h26v16a2 2 0 0 1-2 2H13a2 2 0 0 1-2-2z"/><path d="M20 18h8"/><path d="M19 29h10"/></svg>',
    spray: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 19h12v18a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"/><path d="M20 19v-6h6v6"/><path d="M26 13h8"/><path d="M34 13v4"/><path d="M34 9v1"/><path d="M21 26h4"/></svg>',
    faucet: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 39h28"/><path d="M15 39V29a8 8 0 0 1 8-8h6"/><path d="M29 21v-7h5v7"/><path d="M25 21h13"/><path d="M29 14V9"/></svg>',
    lamp: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 39h18"/><path d="M24 39V17"/><path d="M13 17h22L30 6H18z"/><path d="M21 28h6"/></svg>',
    wrench: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M31 7a11 11 0 0 0-9.6 16.4L8.8 36a4.2 4.2 0 0 0 6 6l12.6-12.6A11 11 0 0 0 43 20l-6.4 6.4-5.6-5.6z"/></svg>',
    dot: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="16"/><path d="M17 24h14"/></svg>'
  };

  /* ----------------------------- helpers ----------------------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }); }
  function money(n) { return ar(Math.round(Number(n) || 0)) + " ج.م"; }
  function toNum(v) {
    var s = String(v == null ? "" : v).replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); })
      .replace(/[^\d.\-]/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  function isYes(v) {
    var s = String(v == null ? "" : v).trim().toLowerCase();
    return s === "نعم" || s === "yes" || s === "true" || s === "1" || s === "y" || s === "متوفر";
  }
  function norm(s) { return String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase(); }
  function hashId(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return Math.abs(h).toString(36);
  }
  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, c = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(c, a); }, ms);
    };
  }
  function catMeta(cat) { return CATS[cat] || { ic: "dot", bg: "#EFEBE3", fg: "#6A6257", soft: "#F8F6F1" }; }

  /* ----------------------------- data layer ----------------------------- */
  function sheetUrl(raw) {
    var u = String(raw || "").trim();
    if (!u) { return ""; }
    var m = u.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9\-_]+)/);
    if (m && !/output=csv|tqx=|\/export\?/.test(u)) {
      var gid = (u.match(/[#&?]gid=(\d+)/) || [])[1];
      return "https://docs.google.com/spreadsheets/d/" + m[1] + "/gviz/tq?tqx=out:csv" + (gid ? "&gid=" + gid : "");
    }
    return u;
  }

  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false, i = 0, c;
    text = String(text || "").replace(/^\uFEFF/, "");
    while (i < text.length) {
      c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { cur += '"'; i += 2; continue; }
          q = false; i++; continue;
        }
        cur += c; i++; continue;
      }
      if (c === '"') { q = true; i++; continue; }
      if (c === ",") { row.push(cur); cur = ""; i++; continue; }
      if (c === "\r") { i++; continue; }
      if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; i++; continue; }
      cur += c; i++;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ""; }); });
  }

  function fetchCSV(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) { throw new Error("csv " + r.status); }
      return r.text();
    }).then(parseCSV);
  }

  function cacheSet(key, val) {
    try { localStorage.setItem(LS_CACHE + key, JSON.stringify({ t: Date.now(), v: val })); } catch (e) {}
  }
  function cacheGet(key, ttl) {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_CACHE + key) || "null");
      if (raw && raw.t && (Date.now() - raw.t) < (ttl || 36e5)) { return raw.v; }
    } catch (e) {}
    return null;
  }

  function findCol(head, names) {
    var i, j;
    for (i = 0; i < head.length; i++) {
      var h = norm(head[i]).replace(/[\s_\-%]/g, "");
      for (j = 0; j < names.length; j++) {
        if (h === norm(names[j]).replace(/[\s_\-%]/g, "")) { return i; }
      }
    }
    return -1;
  }

  function rowsToItems(rows) {
    if (!rows || rows.length < 2) { return []; }
    var head = rows[0];
    var cols = {
      title: findCol(head, ["الاسم", "العنوان", "title", "name"]),
      brand: findCol(head, ["الماركة", "البراند", "brand"]),
      category: findCol(head, ["القسم", "التصنيف", "category"]),
      price: findCol(head, ["السعر", "price"]),
      desc: findCol(head, ["الوصف", "desc", "description"]),
      available: findCol(head, ["متوفر", "available"]),
      qty: findCol(head, ["الكمية", "qty", "quantity"]),
      discount: findCol(head, ["خصم", "discount"]),
      icon: findCol(head, ["رمز", "icon", "emoji"])
    };
    if (cols.title < 0 || cols.price < 0) { return []; }
    var out = [], seen = {};
    for (var i = 1; i < rows.length; i++) {
      var r = rows[i];
      var title = String(r[cols.title] == null ? "" : r[cols.title]).trim();
      var price = Math.round(toNum(r[cols.price]));
      if (!title || price <= 0) { continue; }
      var brand = cols.brand >= 0 ? String(r[cols.brand] || "").trim() : "";
      var id = "p" + hashId(norm(title) + "|" + norm(brand));
      if (seen[id]) { var k = 2; while (seen[id + "_" + k]) { k++; } id = id + "_" + k; }
      seen[id] = 1;
      var qtyRaw = cols.qty >= 0 ? String(r[cols.qty] == null ? "" : r[cols.qty]).trim() : "";
      var qty = qtyRaw === "" ? null : Math.max(0, Math.round(toNum(qtyRaw)));
      out.push({
        id: id,
        title: title,
        brand: brand,
        category: (cols.category >= 0 ? String(r[cols.category] || "").trim() : "") || "أدوات",
        price: price,
        desc: cols.desc >= 0 ? String(r[cols.desc] || "").trim() : "",
        available: (cols.available >= 0 ? isYes(r[cols.available]) : true) && (qty === null || qty > 0),
        qty: qty,
        discount: cols.discount >= 0 ? Math.max(0, Math.min(95, toNum(r[cols.discount]))) : 0,
        icon: cols.icon >= 0 ? String(r[cols.icon] || "").trim() : ""
      });
    }
    return out;
  }

  function localItems() {
    return LOCAL.map(function (b, i) {
      return {
        id: b.id || ("l" + i),
        title: String(b.title || "").trim(),
        brand: String(b.author || "").trim(),
        category: String(b.category || "أدوات").trim(),
        price: Math.round(toNum(b.price)),
        desc: String(b.desc || "").trim(),
        available: b.available !== false,
        qty: typeof b.qty === "number" ? b.qty : null,
        discount: Math.max(0, Math.min(95, toNum(b.discount))),
        icon: String(b.icon || "").trim()
      };
    }).filter(function (b) { return b.title && b.price > 0; });
  }

  function adminOverrides() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_ADMIN) || "null");
      if (raw && Array.isArray(raw.items) && raw.items.length) { return raw.items; }
    } catch (e) {}
    return null;
  }

  function settingsMap(rows) {
    var out = {};
    if (!rows || rows.length < 2) { return out; }
    var kc = findCol(rows[0], ["key", "المفتاح"]), vc = findCol(rows[0], ["value", "القيمة"]);
    if (kc < 0 || vc < 0) { kc = 0; vc = 1; }
    for (var i = 1; i < rows.length; i++) {
      var k = String(rows[i][kc] || "").trim();
      if (k) { out[k] = String(rows[i][vc] == null ? "" : rows[i][vc]).trim(); }
    }
    return out;
  }

  function loadData() {
    var prodUrl = sheetUrl((CFG.sheets || {}).books || CFG.sheetCsvUrl);
    var setUrl = sheetUrl((CFG.sheets || {}).settings);
    var jobs = [];

    if (prodUrl) {
      jobs.push(fetchCSV(prodUrl).then(function (rows) {
        var items = rowsToItems(rows);
        if (items.length) { cacheSet("products", items); state.source = "sheet"; return items; }
        return null;
      }).catch(function () { return null; }));
    } else { jobs.push(Promise.resolve(null)); }

    if (setUrl) {
      jobs.push(fetchCSV(setUrl).then(function (rows) {
        var m = settingsMap(rows);
        if (m && Object.keys(m).length) { cacheSet("settings", m); return m; }
        return null;
      }).catch(function () { return null; }));
    } else { jobs.push(Promise.resolve(null)); }

    return Promise.all(jobs).then(function (res) {
      var override = adminOverrides();
      var items = override || res[0] || cacheGet("products", 864e5) || localItems();
      var s = res[1] || cacheGet("settings", 864e5) || null;
      if (s) { applySettings(s); }
      return items;
    });
  }

  function applySettings(s) {
    if (s.site_name) { SET.site_name = s.site_name; }
    if (s.tagline) { SET.tagline = s.tagline; }
    if (s.hero_title) { SET.hero_title = s.hero_title; }
    if (s.hero_sub) { SET.hero_sub = s.hero_sub; }
    if (s.delivery_note) { SET.delivery_note = s.delivery_note; }
    if (s.whatsapp_number) { CFG.whatsapp = s.whatsapp_number; }
  }

  /* ----------------------------- branding ----------------------------- */
  function applyBrand() {
    var name = SET.site_name || CFG.brand || "مسار هوم";
    var tag = SET.tagline || CFG.tagline || "";
    var wa = String(CFG.whatsapp || SET.whatsapp_number || "201000000000").replace(/\D/g, "");
    CFG.whatsapp = wa;

    var el;
    if ((el = $("#brandName"))) { el.textContent = name; }
    if ((el = $("#ftrBrand"))) { el.textContent = name; }
    if ((el = $("#brandTag"))) { el.textContent = tag; }
    if ((el = $("#heroText")) && (SET.hero_sub || CFG.hero)) {
      el.textContent = SET.hero_sub || (CFG.hero && CFG.hero.text) || el.textContent;
    }
    if ((el = $("#ftrArea"))) { el.textContent = CFG.area || el.textContent; }
    if ((el = $("#year"))) { el.textContent = ar(new Date().getFullYear()); }
    if ((el = $("#ftrPhone"))) {
      if (CFG.demoWhatsapp) {
        el.textContent = "٠١٠٠ ٠٠٠ ٠٠٠٠ (نموذج)";
        el.removeAttribute("href");
      } else {
        el.textContent = CFG.phone || ("+" + wa);
        el.href = "tel:+" + wa;
      }
    }
    var waLink = "https://wa.me/" + wa + "?text=" + encodeURIComponent("السلام عليكم، عايز أستفسر عن منتج من " + name);
    ["#ftrWa", "#mMenuWa"].forEach(function (sel) {
      var a = $(sel);
      if (!a) { return; }
      if (CFG.demoWhatsapp) {
        a.textContent = "واتساب (نموذج)";
        a.setAttribute("href", "#");
        a.onclick = function (ev) {
          ev.preventDefault();
          toast("ده نموذج — رقم واتساب المتجر بيتحط بعد الشراء.");
        };
      } else {
        a.href = waLink;
        a.target = "_blank";
        a.rel = "noopener";
        a.onclick = null;
      }
    });
  }

  /* ----------------------------- tile art ----------------------------- */
  function toneStyle(cat, id) {
    var m = catMeta(cat);
    var h = 0;
    for (var i = 0; i < (id || "").length; i++) { h = (h * 31 + id.charCodeAt(i)) % 9973; }
    var v = h % 3;
    var a, b;
    if (v === 0) { a = m.soft; b = m.bg; }
    else if (v === 1) { a = m.bg; b = m.deep || m.bg; }
    else { a = "#FFFFFF"; b = m.soft; }
    return "background:linear-gradient(150deg," + a + "," + b + ");color:" + m.fg;
  }

  function imgFor(it) {
    var map = window.PRODUCT_IMAGES || {};
    var src = it.image || map[it.title] || map[norm(it.title)];
    return src ? String(src) : "";
  }

  function tileHTML(it, cls) {
    var m = catMeta(it.category);
    var src = imgFor(it);
    if (src) {
      return '<div class="' + cls + ' tile photo">' +
        '<img src="' + esc(src) + '" alt="' + esc(it.title) + '" loading="lazy" decoding="async">' +
      '</div>';
    }
    return '<div class="' + cls + ' tile" style="' + toneStyle(it.category, it.id) + '">' +
      '<span class="tile-ic" aria-hidden="true">' + (ICONS[m.ic] || ICONS.dot) + '</span>' +
    '</div>';
  }

  // ترتيب بيخلط الأقسام: كل قسم ياخد دوره، عشان الشبكة تبان منوعة
  function interleave(list) {
    var groups = {}, order = [];
    list.forEach(function (it) {
      if (!groups[it.category]) { groups[it.category] = []; order.push(it.category); }
      groups[it.category].push(it);
    });
    var out = [], more = true, i = 0;
    while (more) {
      more = false;
      for (var k = 0; k < order.length; k++) {
        var g = groups[order[k]];
        if (g[i]) { out.push(g[i]); more = true; }
      }
      i++;
    }
    return out;
  }

  function finalPrice(it) {
    if (!it.discount) { return it.price; }
    return Math.max(1, Math.round(it.price * (100 - it.discount) / 100));
  }

  /* ----------------------------- filtering ----------------------------- */
  function buildChips() {
    var cats = {};
    state.items.forEach(function (it) { cats[it.category] = (cats[it.category] || 0) + 1; });
    var names = CAT_ORDER.filter(function (c) { return cats[c]; })
      .concat(Object.keys(cats).filter(function (c) { return CAT_ORDER.indexOf(c) < 0; }));

    var chips = [{ id: "all", label: "كل المنتجات", n: state.items.length }];
    names.forEach(function (c) { chips.push({ id: "cat:" + c, label: c, n: cats[c] }); });
    var saleN = state.items.filter(function (it) { return it.discount > 0; }).length;
    if (saleN) { chips.push({ id: "sale", label: "عليه خصم", n: saleN }); }

    $("#chips").innerHTML = chips.map(function (c) {
      return '<button class="chip' + (state.filter === c.id ? " on" : "") + '" data-filter="' + esc(c.id) + '" type="button">' +
        esc(c.label) + ' <span class="n">' + ar(c.n) + '</span></button>';
    }).join("");
  }

  function applyFilter() {
    var q = norm(state.q);
    var base = state.sort === "default" ? (state.ordered || state.items) : state.items;
    var list = base.filter(function (it) {
      if (state.filter === "sale" && !it.discount) { return false; }
      if (state.filter.indexOf("cat:") === 0 && it.category !== state.filter.slice(4)) { return false; }
      if (!q) { return true; }
      return norm(it.title).indexOf(q) > -1 || norm(it.brand).indexOf(q) > -1 || norm(it.category).indexOf(q) > -1;
    });

    if (state.sort === "cheap") { list.sort(function (a, b) { return finalPrice(a) - finalPrice(b); }); }
    else if (state.sort === "expensive") { list.sort(function (a, b) { return finalPrice(b) - finalPrice(a); }); }
    else if (state.sort === "az") { list.sort(function (a, b) { return a.title.localeCompare(b.title, "ar"); }); }

    state.view = list;
    state.page = 1;
    renderCatalog();
  }

  /* ----------------------------- render ----------------------------- */
  function cardHTML(it) {
    var price = finalPrice(it);
    var badges = "";
    if (!it.available) { badges += '<span class="badge out">نافد</span>'; }
    else if (it.discount) { badges += '<span class="badge">خصم ' + ar(it.discount) + '٪</span>'; }
    var was = it.discount ? '<span class="was">' + ar(it.price) + '</span>' : "";
    return '<article class="card' + (it.available ? "" : " is-out") + '" data-id="' + esc(it.id) + '">' +
      '<div class="card-media">' +
        (badges ? '<div class="card-badges">' + badges + '</div>' : "") +
        '<button data-open="' + esc(it.id) + '" aria-label="تفاصيل ' + esc(it.title) + '" style="width:100%;display:block">' + tileHTML(it, "") + '</button>' +
      '</div>' +
      '<div class="card-body">' +
        '<span class="card-cat">' + esc(it.category) + '</span>' +
        '<h3 class="card-title"><button data-open="' + esc(it.id) + '" style="text-align:start">' + esc(it.title) + '</button></h3>' +
        '<span class="card-author">' + (it.brand ? esc(it.brand) : "&nbsp;") + '</span>' +
        '<div class="card-foot">' +
          '<span class="price"><b>' + ar(price) + '</b><span class="cur">ج.م</span>' + was + '</span>' +
          (it.available
            ? '<button class="add-btn" data-add="' + esc(it.id) + '" aria-label="أضف للسلة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>'
            : '<button class="add-btn" disabled aria-label="نافد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCatalog() {
    var total = state.view.length;
    var shown = state.view.slice(0, state.page * PER_PAGE);
    $("#grid").innerHTML = shown.length
      ? shown.map(cardHTML).join("")
      : '<div class="empty" style="grid-column:1/-1"><b>مفيش نتائج للبحث ده</b>جرّب كلمة تانية أو شيل الفلاتر.</div>';
    $("#resultCount").innerHTML = total
      ? 'بيظهر <b>' + ar(shown.length) + '</b> من <b>' + ar(total) + '</b> منتج'
      : 'مفيش منتجات مطابقة';
    var more = $("#moreBtn");
    if (total > shown.length) {
      more.hidden = false;
      more.textContent = "اعرض " + ar(Math.min(PER_PAGE, total - shown.length)) + " منتجات كمان";
    } else { more.hidden = true; }
    $$("#chips .chip").forEach(function (c) {
      c.classList.toggle("on", c.getAttribute("data-filter") === state.filter);
    });
  }

  function renderRails() {
    var base = state.ordered || state.items;
    var avail = base.filter(function (it) { return it.available; });
    var top = avail.slice(0, 4);
    var deals = base.filter(function (it) { return it.discount > 0; }).slice(0, 4);
    $("#railTop").innerHTML = top.map(cardHTML).join("");
    var wrap = $("#deals");
    if (!deals.length) { if (wrap) { wrap.hidden = true; } }
    else { $("#railDeals").innerHTML = deals.map(cardHTML).join(""); }
  }

  function renderCats() {
    var counts = {};
    state.items.forEach(function (it) { counts[it.category] = (counts[it.category] || 0) + 1; });
    var names = CAT_ORDER.filter(function (c) { return counts[c]; })
      .concat(Object.keys(counts).filter(function (c) { return CAT_ORDER.indexOf(c) < 0; }));
    $("#catGrid").innerHTML = names.map(function (c) {
      var m = catMeta(c);
      return '<button class="catcard" data-filter="cat:' + esc(c) + '" data-goto="products">' +
        '<span class="catcard-ic" style="background:' + m.bg + ';color:' + m.fg + '">' + (ICONS[m.ic] || ICONS.dot) + '</span>' +
        '<span class="catcard-txt"><b>' + esc(c) + '</b><span>' + ar(counts[c]) + ' منتج</span></span>' +
        '<svg class="catcard-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>' +
      '</button>';
    }).join("");
  }

  function renderHero() {
    var picks = (state.ordered || state.items).filter(function (it) { return it.available; });
    var pick = [];
    CAT_ORDER.forEach(function (c) {
      var f = picks.filter(function (it) { return it.category === c; })[0];
      if (f) { pick.push(f); }
    });
    pick = pick.slice(0, 4);
    if (!pick.length) { pick = picks.slice(0, 4); }
    $("#heroCollage").innerHTML = pick.map(function (it, i) {
      var m = catMeta(it.category);
      return '<div class="hc-cell hc-' + (i + 1) + '" style="background:linear-gradient(150deg,' + m.soft + ',' + m.bg + ');color:' + m.fg + '">' +
        '<span class="tile-ic" aria-hidden="true">' + (ICONS[m.ic] || ICONS.dot) + '</span>' +
        '<span class="hc-label">' + esc(it.category) + '</span>' +
      '</div>';
    }).join("");

    var about = state.items.slice(6, 9);
    $("#aboutTiles").innerHTML = about.map(function (it) {
      var m = catMeta(it.category);
      return '<div class="about-tile" style="background:linear-gradient(150deg,' + m.soft + ',' + m.bg + ');color:' + m.fg + '">' +
        '<span class="tile-ic" aria-hidden="true">' + (ICONS[m.ic] || ICONS.dot) + '</span></div>';
    }).join("");
  }

  function renderStats() {
    var n = state.items.length;
    var cats = {};
    state.items.forEach(function (it) { cats[it.category] = 1; });
    if ($("#statProducts")) { $("#statProducts").textContent = ar(n); }
    if ($("#statCats")) { $("#statCats").textContent = ar(Object.keys(cats).length); }
  }

  /* ----------------------------- cart ----------------------------- */
  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_CART) || "{}");
      if (raw && typeof raw === "object") { state.cart = raw; }
    } catch (e) { state.cart = {}; }
  }
  function saveCart() {
    try { localStorage.setItem(LS_CART, JSON.stringify(state.cart)); } catch (e) {}
  }
  function byId(id) {
    for (var i = 0; i < state.items.length; i++) { if (state.items[i].id === id) { return state.items[i]; } }
    return null;
  }
  function cartItems() {
    var out = [];
    Object.keys(state.cart).forEach(function (id) {
      var it = byId(id);
      if (it && state.cart[id] > 0) { out.push({ item: it, qty: state.cart[id] }); }
    });
    return out;
  }
  function cartCount() {
    return Object.keys(state.cart).reduce(function (n, id) { return byId(id) ? n + state.cart[id] : n; }, 0);
  }
  function cartTotal() {
    return cartItems().reduce(function (t, x) { return t + finalPrice(x.item) * x.qty; }, 0);
  }
  function addToCart(id, qty) {
    var it = byId(id);
    if (!it || !it.available) { return; }
    var max = it.qty == null ? 99 : it.qty;
    state.cart[id] = Math.min(max, (state.cart[id] || 0) + (qty || 1));
    saveCart();
    renderCart();
    toast("اتضاف للسلة: " + it.title);
  }
  function setQty(id, n) {
    var it = byId(id);
    if (!it) { return; }
    var max = it.qty == null ? 99 : it.qty;
    if (n <= 0) { delete state.cart[id]; } else { state.cart[id] = Math.min(max, n); }
    saveCart();
    renderCart();
  }

  function renderCart() {
    var items = cartItems();
    var body = $("#cartBody");
    if (!items.length) {
      body.innerHTML = '<div class="cart-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7V5.6A3 3 0 0 1 12 3a3 3 0 0 1 3 2.6V7"/></svg>' +
        '<b>السلة فاضية</b>اختار منتج من المتجر وابدأ.</div>';
      $("#cartFoot").hidden = true;
    } else {
      body.innerHTML = items.map(function (x) {
        return '<div class="cart-item">' +
          '<div class="ci-cover">' + tileHTML(x.item, "") + '</div>' +
          '<div class="ci-body">' +
            '<div class="ci-title">' + esc(x.item.title) + '</div>' +
            '<div class="ci-meta">' + esc(x.item.category) + (x.item.brand ? " · " + esc(x.item.brand) : "") + '</div>' +
            '<div class="ci-row">' +
              '<span class="qty"><button data-dec="' + esc(x.item.id) + '" aria-label="أقل">−</button>' +
              '<span>' + ar(x.qty) + '</span>' +
              '<button data-inc="' + esc(x.item.id) + '" aria-label="أكتر">+</button></span>' +
              '<span class="ci-price">' + money(finalPrice(x.item) * x.qty) + '</span>' +
            '</div>' +
            '<button class="ci-del" data-del="' + esc(x.item.id) + '">شيل من السلة</button>' +
          '</div>' +
        '</div>';
      }).join("");
      $("#cartFoot").hidden = false;
      $("#cartTotal").textContent = money(cartTotal());
    }
    var n = cartCount();
    $("#cartCount").textContent = ar(n);
    $("#cartCountTxt").textContent = n ? ar(n) + (n === 1 ? " منتج" : " منتجات") : "فاضية";
    var mbar = $("#mbar");
    if (mbar) {
      mbar.hidden = !n;
      if (n) { $("#mbarTotal").textContent = money(cartTotal()); }
    }
  }

  /* ----------------------------- drawer / modals ----------------------------- */
  function lock(on) { document.body.classList.toggle("is-locked", on); }

  function openCart() {
    renderCart();
    $("#overlay").classList.add("on");
    $("#cartDrawer").classList.add("on");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    lock(true);
  }
  function closeAll() {
    $("#overlay").classList.remove("on");
    $("#cartDrawer").classList.remove("on");
    $("#cartDrawer").setAttribute("aria-hidden", "true");
    $("#pmModal").classList.remove("on");
    $("#coModal").classList.remove("on");
    lock(false);
  }

  var pmQty = 1;
  function waAskLink(it) {
    var msg = "السلام عليكم، عايز أعرف أكتر عن «" + it.title + "» من " + (SET.site_name || CFG.brand);
    return "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(msg);
  }

  function openItem(id) {
    var it = byId(id);
    if (!it) { return; }
    var price = finalPrice(it);
    var was = it.discount ? '<span class="was">' + ar(it.price) + ' ج.م</span>' : "";
    $("#pmCard").innerHTML =
      '<button class="modal-close" data-close="1" aria-label="إغلاق">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      '</button>' +
      '<div class="pm-in">' +
        '<div class="pm-media">' + tileHTML(it, "") + '</div>' +
        '<div class="pm-body">' +
          '<span class="pm-cat">' + esc(it.category) + '</span>' +
          '<h3>' + esc(it.title) + '</h3>' +
          (it.brand ? '<div class="pm-author">' + esc(it.brand) + '</div>' : "") +
          '<p class="pm-desc">' + (it.desc ? esc(it.desc) : "منتج متاح في المتجر. الأوردر بيتأكد على واتساب قبل الشحن، والدفع عند الاستلام.") + '</p>' +
          '<div class="pm-price"><b>' + ar(price) + '</b><span class="cur">ج.م</span>' + was + '</div>' +
          '<div class="pm-stock ' + (it.available ? "in" : "out") + '"><span class="dot"></span>' +
            (it.available ? (it.qty != null ? "متوفر — باقي " + ar(it.qty) + " قطعة" : "متوفر في المخزن") : "نافد حاليًا") +
          '</div>' +
          '<div class="pm-actions">' +
            (it.available
              ? '<span class="qty"><button data-pmdec="1" aria-label="أقل">−</button><span id="pmQty">١</span><button data-pminc="1" aria-label="أكتر">+</button></span>' +
                '<button class="btn btn-primary" data-pmadd="' + esc(it.id) + '">أضف للسلة</button>'
              : '<button class="btn btn-ghost" disabled>نافد حاليًا</button>') +
            '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waAskLink(it) + '">اسأل عنه</a>' +
          '</div>' +
          '<div class="pm-meta">' +
            '<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg> الدفع عند الاستلام</div>' +
            '<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg> توصيل لكل محافظات مصر</div>' +
            '<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg> بيتأكد على واتساب قبل الشحن</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    $("#pmModal").classList.add("on");
    lock(true);
    pmQty = 1;
  }

  /* ----------------------------- checkout ----------------------------- */
  var GOVS = ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "البحيرة", "المنوفية",
    "الغربية", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء",
    "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر",
    "الوادي الجديد", "مطروح"];

  function openCheckout() {
    if (!cartItems().length) { toast("السلة فاضية"); return; }
    var items = cartItems();
    $("#coCard").innerHTML =
      '<button class="modal-close" data-close="1" aria-label="إغلاق">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
      '</button>' +
      '<div class="form-head">' +
        '<h3>إتمام الطلب</h3>' +
        '<p>اكتب بياناتك، والأوردر هيتبعت لنا على واتساب جاهز.</p>' +
      '</div>' +
      '<form class="form-body" id="coForm" novalidate>' +
        '<div class="form-summary">' +
          items.slice(0, 4).map(function (x) {
            return '<div class="row"><span>' + esc(x.item.title) + ' × ' + ar(x.qty) + '</span><span>' + money(finalPrice(x.item) * x.qty) + '</span></div>';
          }).join("") +
          (items.length > 4 ? '<div class="row"><span>و ' + ar(items.length - 4) + ' منتجات كمان</span><span></span></div>' : "") +
          '<div class="row total"><span>الإجمالي</span><span>' + money(cartTotal()) + '</span></div>' +
        '</div>' +
        '<div class="field" id="fName"><label for="coName">الاسم</label><input id="coName" name="name" autocomplete="name" placeholder="اسمك بالكامل"><span class="hint">اكتب اسمك</span></div>' +
        '<div class="field" id="fPhone"><label for="coPhone">رقم الموبايل (واتساب)</label><input id="coPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"><span class="hint">اكتب رقم مصري صحيح (١١ رقم)</span></div>' +
        '<div class="field" id="fGov"><label for="coGov">المحافظة</label><select id="coGov" name="gov"><option value="">اختار المحافظة</option>' +
          GOVS.map(function (g) { return '<option>' + g + '</option>'; }).join("") + '</select><span class="hint">اختار المحافظة</span></div>' +
        '<div class="field" id="fAddr"><label for="coAddr">العنوان</label><input id="coAddr" name="addr" autocomplete="street-address" placeholder="الشارع، العلامة المميزة، المدينة"><span class="hint">اكتب العنوان بالتفصيل</span></div>' +
        '<div class="field"><label for="coNote">ملاحظات (اختياري)</label><textarea id="coNote" name="note" placeholder="أي حاجة تحب تقولها"></textarea></div>' +
        '<div class="demo-note">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>' +
          '<span>دي نسخة عرض: مفيش دفع أونلاين. الأوردر بيتبعت على واتساب للتوافق على الشحن، والدفع عند الاستلام.</span>' +
        '</div>' +
        '<button class="btn btn-primary btn-block" type="submit">' + (CFG.demoWhatsapp ? "جهّز الأوردر (نموذج)" : "ابعت الأوردر على واتساب") + '</button>' +
      '</form>';
    $("#coModal").classList.add("on");
    lock(true);
    setTimeout(function () { var n = $("#coName"); if (n) { n.focus(); } }, 180);
  }

  function orderId() {
    var d = new Date();
    var pad = function (v) { return String(v).padStart(2, "0"); };
    return "MHO-" + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" +
      String(Math.floor(Math.random() * 9000) + 1000);
  }

  function submitCheckout(e) {
    e.preventDefault();
    var name = $("#coName").value.trim();
    var phone = $("#coPhone").value.replace(/[^\d]/g, "").replace(/^20/, "0").replace(/^0?1/, "01");
    var gov = $("#coGov").value;
    var addr = $("#coAddr").value.trim();
    var note = $("#coNote").value.trim();
    var ok = true;
    function mark(id, bad) {
      var f = $("#" + id);
      if (!f) { return; }
      f.classList.toggle("err", bad);
      if (bad) { ok = false; }
    }
    mark("fName", name.length < 3);
    mark("fPhone", !/^01[0-9]{9}$/.test(phone));
    mark("fGov", !gov);
    mark("fAddr", addr.length < 8);
    if (!ok) { return; }

    var id = orderId();
    var lines = ["*أوردر جديد — " + (SET.site_name || CFG.brand) + "*", "رقم الأوردر: " + id, "", "*المنتجات:*"];
    cartItems().forEach(function (x) {
      lines.push("• " + x.item.title + " × " + x.qty + " — " + finalPrice(x.item) * x.qty + " ج.م");
    });
    lines.push("", "*الإجمالي:* " + cartTotal() + " ج.م");
    lines.push("", "*بيانات العميل:*", "الاسم: " + name, "الموبايل: " + phone, "المحافظة: " + gov, "العنوان: " + addr);
    if (note) { lines.push("ملاحظات: " + note); }
    lines.push("", "الشحن يتأكد على واتساب. الدفع عند الاستلام.");
    var url = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));

    $("#coCard").innerHTML =
      '<div class="done">' +
        '<div class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg></div>' +
        '<h3>' + (CFG.demoWhatsapp ? "تم تجهيز الأوردر (نموذج)" : "تم تجهيز الأوردر") + '</h3>' +
        '<p>' + (CFG.demoWhatsapp
          ? "ده نموذج تجريبي — مفيش دفع حقيقي. الرسالة دي هي اللي بتوصل للمتجر على واتساب لما رقم المتجر يتحط في إعدادات الموقع."
          : "دوس تحت وهتفتح واتساب برسالة الأوردر جاهزة — ابعت الرسالة وهنأكد معاك الشحن.") + '</p>' +
        '<span class="order-no">' + esc(id) + '</span>' +
        (CFG.demoWhatsapp
          ? '<pre class="order-msg" id="orderMsg">' + esc(lines.join("\n")) + '</pre>' +
            '<div><button type="button" class="btn btn-wa btn-block" id="copyOrder">انسخ رسالة الأوردر</button></div>'
          : '<div><a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="' + esc(url) + '">افتح واتساب وابعت الأوردر</a></div>') +
        '<div style="margin-top:10px"><button class="btn btn-ghost btn-block" data-close="1">رجوع للمتجر</button></div>' +
      '</div>';

    if (CFG.demoWhatsapp) {
      var cp = $("#copyOrder");
      if (cp) {
        cp.onclick = function () {
          var txt = lines.join("\n");
          function fb() {
            var ta = document.createElement("textarea");
            ta.value = txt;
            ta.setAttribute("readonly", "readonly");
            ta.style.position = "fixed";
            ta.style.top = "-1000px";
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); toast("تم نسخ الرسالة"); }
            catch (e2) { toast("انسخ الرسالة باليد من الصندوق"); }
            document.body.removeChild(ta);
          }
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt).then(function () { toast("تم نسخ الرسالة"); }, fb);
            } else { fb(); }
          } catch (e) { fb(); }
        };
      }
    } else {
      try { window.open(url, "_blank", "noopener"); } catch (err) {}
    }

    state.cart = {};
    saveCart();
    renderCart();
  }

  /* ----------------------------- toast ----------------------------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    if (!t) { return; }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  /* ----------------------------- events ----------------------------- */
  function bind() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-add],[data-open],[data-inc],[data-dec],[data-del],[data-close],[data-pmadd],[data-pminc],[data-pmdec],[data-filter],[data-chip-link]");
      if (!t) { return; }

      if (t.hasAttribute("data-close")) { closeAll(); return; }
      if (t.hasAttribute("data-filter")) {
        state.filter = t.getAttribute("data-filter");
        state.page = 1;
        applyFilter();
        if (t.hasAttribute("data-goto")) {
          var el = $("#products");
          var top = el.getBoundingClientRect().top + window.pageYOffset - 84;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
        return;
      }
      if (t.hasAttribute("data-chip-link")) {
        state.filter = t.getAttribute("data-chip-link");
        state.page = 1;
        applyFilter();
        return;
      }
      if (t.hasAttribute("data-add")) { addToCart(t.getAttribute("data-add")); return; }
      if (t.hasAttribute("data-open")) { openItem(t.getAttribute("data-open")); return; }
      if (t.hasAttribute("data-inc")) { setQty(t.getAttribute("data-inc"), (state.cart[t.getAttribute("data-inc")] || 0) + 1); return; }
      if (t.hasAttribute("data-dec")) { setQty(t.getAttribute("data-dec"), (state.cart[t.getAttribute("data-dec")] || 0) - 1); return; }
      if (t.hasAttribute("data-del")) { setQty(t.getAttribute("data-del"), 0); return; }
      if (t.hasAttribute("data-pminc")) {
        pmQty = Math.min(99, pmQty + 1);
        if ($("#pmQty")) { $("#pmQty").textContent = ar(pmQty); }
        return;
      }
      if (t.hasAttribute("data-pmdec")) {
        pmQty = Math.max(1, pmQty - 1);
        if ($("#pmQty")) { $("#pmQty").textContent = ar(pmQty); }
        return;
      }
      if (t.hasAttribute("data-pmadd")) { addToCart(t.getAttribute("data-pmadd"), pmQty); return; }
    });

    $("#cartBtn").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", closeAll);
    $("#overlay").addEventListener("click", closeAll);
    $("#mbarBtn").addEventListener("click", openCart);
    $("#checkoutBtn").addEventListener("click", openCheckout);

    $("#pmModal").addEventListener("click", function (e) { if (e.target === this) { closeAll(); } });
    $("#coModal").addEventListener("click", function (e) { if (e.target === this) { closeAll(); } });

    document.addEventListener("submit", function (e) {
      if (e.target && e.target.id === "coForm") { submitCheckout(e); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAll(); } });

    var search = debounce(function (v, src) {
      state.q = v;
      if (src === "top") { $("#qCatalog").value = v; } else { $("#qTop").value = v; }
      applyFilter();
    }, 180);

    $("#qTop").addEventListener("input", function () {
      search(this.value, "top");
      if (this.value.length > 1) {
        var el = $("#products");
        var top = el.getBoundingClientRect().top + window.pageYOffset - 84;
        if (window.pageYOffset < top - 40) { window.scrollTo({ top: top, behavior: "smooth" }); }
      }
    });
    $("#qTop").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); $("#products").scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    $("#qCatalog").addEventListener("input", function () { search(this.value, "cat"); });
    $("#sortSel").addEventListener("change", function () { state.sort = this.value; state.page = 1; applyFilter(); });
    $("#moreBtn").addEventListener("click", function () { state.page++; renderCatalog(); });
    $("#menuBtn").addEventListener("click", function () {
      var open = $("#mmenu").classList.toggle("open");
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("#mmenu a").forEach(function (a) {
      a.addEventListener("click", function () {
        $("#mmenu").classList.remove("open");
        $("#menuBtn").setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------- boot ----------------------------- */
  function boot() {
    applyBrand();
    loadCart();
    bind();
    loadData().then(function (items) {
      state.items = items || [];
      state.ordered = interleave(state.items);
      state.view = state.ordered.slice();
      renderStats();
      buildChips();
      renderCats();
      renderHero();
      renderRails();
      renderCatalog();
      renderCart();
    }).catch(function () {
      state.items = localItems();
      state.ordered = interleave(state.items);
      state.view = state.ordered.slice();
      renderStats();
      buildChips();
      renderCats();
      renderHero();
      renderRails();
      renderCatalog();
      renderCart();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
