/* ==========================================================================
   مسار هوم — لوحة إدارة المنتجات
   التعديلات بتتحفظ في localStorage بنفس المفتاح اللي المتجر بيقرأ منه
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var LOCAL = Array.isArray(window.BOOKS) ? window.BOOKS : [];
  var KEY = "mh_products_v1";
  var SESSION = "mh_admin_ok";
  var CODE = String(CFG.adminCode || "MASAR2027");

  var state = { items: [], editId: null, q: "", cat: "" };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function norm(s) { return String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase(); }
  function hashId(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return Math.abs(h).toString(36);
  }
  function toNum(v) {
    var n = parseFloat(String(v == null ? "" : v).replace(/[^\d.\-]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  function toast(msg) {
    var t = $("#toast");
    if (!t) { return; }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("on"); }, 2000);
  }

  /* ---------- التخزين ---------- */
  function readStore() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && Array.isArray(raw.items)) { return raw.items; }
    } catch (e) {}
    return null;
  }
  function writeStore(items) {
    try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), items: items })); } catch (e) {}
  }
  function baseItems() {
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
    }).filter(function (b) { return b.title; });
  }

  /* ---------- الدخول ---------- */
  function unlock() {
    $("#gate").hidden = true;
    $("#panel").hidden = false;
    $("#logoutBtn").hidden = false;
    start();
  }

  function bindGate() {
    var go = function () {
      var v = $("#codeInput").value.trim();
      if (v === CODE) {
        try { sessionStorage.setItem(SESSION, "1"); } catch (e) {}
        $("#gateErr").textContent = "";
        unlock();
      } else {
        $("#gateErr").textContent = "الكود غلط، جرّب تاني";
        $("#codeInput").value = "";
        $("#codeInput").focus();
      }
    };
    $("#loginBtn").addEventListener("click", go);
    $("#codeInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { go(); } });
    $("#logoutBtn").addEventListener("click", function () {
      try { sessionStorage.removeItem(SESSION); } catch (e) {}
      location.reload();
    });
  }

  /* ---------- الجدول ---------- */
  function render() {
    var q = norm(state.q);
    var rows = state.items.filter(function (it) {
      if (state.cat && it.category !== state.cat) { return false; }
      if (!q) { return true; }
      return norm(it.title).indexOf(q) > -1 || norm(it.brand).indexOf(q) > -1;
    });

    $("#admCount").textContent = ar(state.items.length) + " منتج في القائمة — بيظهر " + ar(rows.length);
    $("#admRows").innerHTML = rows.length ? rows.map(function (it) {
      var price = it.discount ? Math.round(it.price * (100 - it.discount) / 100) : it.price;
      return '<tr data-id="' + esc(it.id) + '">' +
        '<td class="t-title">' + esc(it.title) + (it.brand ? '<div style="font-size:11px;color:var(--muted);font-weight:600">' + esc(it.brand) + '</div>' : '') + '</td>' +
        '<td>' + esc(it.category) + '</td>' +
        '<td class="t-num">' + ar(price) + (it.discount ? ' <span style="font-size:11px;color:var(--muted)">من ' + ar(it.price) + '</span>' : '') + '</td>' +
        '<td>' + (it.qty == null ? "مفتوح" : ar(it.qty)) + '</td>' +
        '<td>' + (it.discount ? ar(it.discount) + '٪' : "—") + '</td>' +
        '<td><span class="adm-badge ' + (it.available ? "on" : "off") + '">' + (it.available ? "متوفر" : "نافد") + '</span></td>' +
        '<td style="white-space:nowrap">' +
          '<button class="adm-btn" data-edit="' + esc(it.id) + '">تعديل</button> ' +
          '<button class="adm-btn" data-toggle="' + esc(it.id) + '">' + (it.available ? "وقّف" : "فعّل") + '</button> ' +
          '<button class="adm-btn danger" data-del="' + esc(it.id) + '">حذف</button>' +
        '</td>' +
      '</tr>';
    }).join("") : '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:26px">مفيش منتجات مطابقة</td></tr>';

    var cats = {};
    state.items.forEach(function (it) { cats[it.category] = 1; });
    var sel = $("#admCat");
    var cur = sel.value;
    sel.innerHTML = '<option value="">كل الأقسام</option>' + Object.keys(cats).map(function (c) {
      return '<option' + (c === cur ? " selected" : "") + '>' + esc(c) + '</option>';
    }).join("");
  }

  /* ---------- الفورم ---------- */
  function resetForm() {
    state.editId = null;
    $("#formTitle").textContent = "إضافة منتج جديد";
    $("#saveBtn").textContent = "أضف المنتج";
    $("#cancelEdit").hidden = true;
    ["fTitle", "fBrand", "fPrice", "fQty", "fDisc", "fDesc"].forEach(function (id) { $("#" + id).value = ""; });
    $("#fCat").value = "مطبخ";
  }

  function fillForm(it) {
    state.editId = it.id;
    $("#formTitle").textContent = "تعديل: " + it.title;
    $("#saveBtn").textContent = "احفظ التعديل";
    $("#cancelEdit").hidden = false;
    $("#fTitle").value = it.title;
    $("#fBrand").value = it.brand || "";
    $("#fCat").value = it.category;
    $("#fPrice").value = it.price;
    $("#fQty").value = it.qty == null ? "" : it.qty;
    $("#fDisc").value = it.discount || "";
    $("#fDesc").value = it.desc || "";
    $("#fTitle").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveForm(e) {
    e.preventDefault();
    var title = $("#fTitle").value.trim();
    var price = Math.round(toNum($("#fPrice").value));
    if (!title) { toast("اكتب اسم المنتج"); return; }
    if (price <= 0) { toast("اكتب سعر صحيح"); return; }

    var qtyRaw = $("#fQty").value.trim();
    var qty = qtyRaw === "" ? null : Math.max(0, Math.round(toNum(qtyRaw)));
    var data = {
      title: title,
      brand: $("#fBrand").value.trim(),
      category: $("#fCat").value,
      price: price,
      desc: $("#fDesc").value.trim(),
      qty: qty,
      discount: Math.max(0, Math.min(95, Math.round(toNum($("#fDisc").value)))),
      available: qty === null ? true : qty > 0
    };

    if (state.editId) {
      state.items = state.items.map(function (it) {
        return it.id === state.editId ? Object.assign({}, it, data) : it;
      });
      toast("اتحفظ التعديل");
    } else {
      var id = "a" + hashId(norm(title) + "|" + Date.now());
      state.items = [{ id: id, icon: "" }].map(function (o) { return Object.assign(o, data); }).concat(state.items);
      toast("اتضاف المنتج");
    }
    writeStore(state.items);
    resetForm();
    render();
  }

  /* ---------- التصدير والاستيراد ---------- */
  function exportJSON() {
    var blob = new Blob([JSON.stringify({ items: state.items }, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-home-products.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast("نزلت نسخة من المنتجات");
  }

  function importJSON(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var data = JSON.parse(String(fr.result));
        var items = Array.isArray(data) ? data : (data.items || []);
        if (!items.length) { throw new Error("empty"); }
        state.items = items.map(function (it, i) {
          return {
            id: it.id || ("i" + i),
            title: String(it.title || "").trim(),
            brand: String(it.brand || it.author || "").trim(),
            category: String(it.category || "أدوات").trim(),
            price: Math.round(toNum(it.price)),
            desc: String(it.desc || "").trim(),
            available: it.available !== false,
            qty: typeof it.qty === "number" ? it.qty : null,
            discount: Math.max(0, Math.min(95, toNum(it.discount))),
            icon: String(it.icon || "").trim()
          };
        }).filter(function (x) { return x.title && x.price > 0; });
        writeStore(state.items);
        render();
        toast("اترفعت " + ar(state.items.length) + " منتج");
      } catch (err) { toast("الملف مش صالح"); }
    };
    fr.readAsText(file);
  }

  /* ---------- التشغيل ---------- */
  function bindPanel() {
    $("#prodForm").addEventListener("submit", saveForm);
    $("#cancelEdit").addEventListener("click", resetForm);
    $("#exportBtn").addEventListener("click", exportJSON);
    $("#importBtn").addEventListener("click", function () { $("#importFile").click(); });
    $("#importFile").addEventListener("change", function () {
      if (this.files && this.files[0]) { importJSON(this.files[0]); }
      this.value = "";
    });
    $("#resetBtn").addEventListener("click", function () {
      if (!confirm("هيتم مسح التعديلات المحلية وترجع لبيانات الشيت. تكمل؟")) { return; }
      try { localStorage.removeItem(KEY); } catch (e) {}
      state.items = baseItems();
      render();
      toast("رجعت بيانات الشيت");
    });
    $("#admSearch").addEventListener("input", function () { state.q = this.value; render(); });
    $("#admCat").addEventListener("change", function () { state.cat = this.value; render(); });

    $("#admRows").addEventListener("click", function (e) {
      var t = e.target.closest("[data-edit],[data-del],[data-toggle]");
      if (!t) { return; }
      var id = t.getAttribute("data-edit") || t.getAttribute("data-del") || t.getAttribute("data-toggle");
      var it = state.items.filter(function (x) { return x.id === id; })[0];
      if (!it) { return; }
      if (t.hasAttribute("data-edit")) { fillForm(it); return; }
      if (t.hasAttribute("data-toggle")) {
        it.available = !it.available;
        if (!it.available) { it.qty = 0; } else if (it.qty === 0) { it.qty = null; }
        writeStore(state.items);
        render();
        return;
      }
      if (t.hasAttribute("data-del")) {
        if (!confirm("تحذف «" + it.title + "»؟")) { return; }
        state.items = state.items.filter(function (x) { return x.id !== id; });
        writeStore(state.items);
        render();
        toast("اتحذف");
      }
    });
  }

  function start() {
    var stored = readStore();
    state.items = stored && stored.length ? stored : baseItems();
    bindPanel();
    resetForm();
    render();
  }

  function boot() {
    bindGate();
    var ok = false;
    try { ok = sessionStorage.getItem(SESSION) === "1"; } catch (e) {}
    if (ok) { unlock(); }
    else { $("#codeInput").focus(); }
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", boot); }
  else { boot(); }
})();
