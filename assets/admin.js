/* ============================================================
   صفحة الإدارة — مسار هوم
   بتقرأ الطلبات المسجّلة على الجهاز (نفس المفتاح اللي الموقع بيكتب فيه)
   ============================================================ */
(function () {
  var CFG = window.SITE_CONFIG || {};
  var LS_ORDERS = "masar_home_orders_v1";
  var LS_UNLOCK = "masar_home_admin_v1";

  var $ = function (s) { return document.querySelector(s); };

  function money(n) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString("ar-EG") + " " + (CFG.currency || "ج.م");
  }

  function orders() {
    try { return JSON.parse(localStorage.getItem(LS_ORDERS) || "[]") || []; } catch (e) { return []; }
  }
  function saveOrders(list) {
    try { localStorage.setItem(LS_ORDERS, JSON.stringify(list.slice(0, 300))); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- بوابة الكود ---------- */
  function unlock() {
    $("#gate").hidden = true;
    $("#panel").hidden = false;
    render();
  }
  function tryGate() {
    var want = String(CFG.adminCode || "").trim();
    var got = String($("#code").value || "").trim();
    if (!want) { $("#gateMsg").textContent = "مفيش كود متظبط في data/config.js"; return; }
    if (got && got === want) {
      try { sessionStorage.setItem(LS_UNLOCK, "1"); } catch (e) {}
      $("#gateMsg").textContent = "";
      unlock();
      return;
    }
    $("#gateMsg").textContent = "الكود غلط، جرّب تاني.";
  }

  /* ---------- الأرقام ---------- */
  function render() {
    var list = orders();
    var live = list.filter(function (o) { return String(o.status || "").indexOf("ملغ") < 0; });
    var sales = live.reduce(function (s, o) {
      return s + (Number(o.total) || 0) + (Number(o.ship) || 0);
    }, 0);
    var avg = live.length ? Math.round(sales / live.length) : 0;
    var weekAgo = Date.now() - 7 * 86400000;
    var week = live.filter(function (o) {
      var t = Date.parse(String(o.ts || "")) || 0;
      return t && t >= weekAgo;
    });

    $("#stats").innerHTML = [
      ["عدد الطلبات", live.length],
      ["إجمالي المبيعات", money(sales)],
      ["متوسط الطلب", money(avg)],
      ["آخر ٧ أيام", week.length]
    ].map(function (x) {
      return '<div class="stat"><b>' + esc(x[1]) + '</b><span>' + esc(x[0]) + '</span></div>';
    }).join("");

    // الأكثر طلبًا
    var counts = {}, names = {};
    live.forEach(function (o) {
      String(o.items || "").split("،").forEach(function (part) {
        var m = part.match(/^\s*(.+?)\s*×\s*(\d+)\s*$/);
        if (!m) { return; }
        var name = m[1], q = Number(m[2]) || 0;
        counts[name] = (counts[name] || 0) + q;
      });
    });
    var top = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 6);
    $("#top").innerHTML = top.length
      ? top.map(function (n) {
          return '<div class="top-item"><span>' + esc(n) + '</span><b>' + counts[n] + ' قطعة</b></div>';
        }).join("")
      : '<p class="empty">لسه مفيش طلبات مسجّلة على الجهاز ده.</p>';

    $("#countLine").textContent = list.length ? (list.length + " طلب") : "";

    if (!list.length) {
      $("#tbl").innerHTML = '<p class="empty">مفيش طلبات لسه. اعمل أوردر من الموقع وهيتسجل هنا على طول.</p>';
      return;
    }

    var rows = list.map(function (o, i) {
      var statuses = ["اتأكد", "اترتب", "اتشحن", "اتسلم", "ملغي"];
      var opts = statuses.map(function (s) {
        return '<option value="' + s + '"' + (String(o.status || "") === s ? " selected" : "") + '>' + s + '</option>';
      }).join("");
      return '<tr>' +
        '<td><b dir="ltr">' + esc(o.no) + '</b><div class="mini">' + esc(o.date || "") + '</div></td>' +
        '<td>' + esc(o.name) + '<div class="mini" dir="ltr">' + esc(o.phone) + '</div></td>' +
        '<td>' + esc(o.gov || "—") + '<div class="mini">' + esc(o.addr || "") + '</div></td>' +
        '<td>' + esc(o.items || "") + '</td>' +
        '<td><b>' + money((Number(o.total) || 0) + (Number(o.ship) || 0)) + '</b>' +
          '<div class="mini">شحن: ' + (o.ship === "" || o.ship == null ? "—" : money(o.ship)) + '</div></td>' +
        '<td><select class="st" data-i="' + i + '">' + opts + '</select></td>' +
        '</tr>';
    }).join("");

    $("#tbl").innerHTML = '<table><thead><tr>' +
      '<th>الأوردر</th><th>العميل</th><th>المحافظة والعنوان</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>';

    Array.prototype.forEach.call(document.querySelectorAll("select.st"), function (sel) {
      sel.addEventListener("change", function () {
        var i = Number(sel.getAttribute("data-i"));
        var all = orders();
        if (!all[i]) { return; }
        all[i].status = sel.value;
        saveOrders(all);
        render();
      });
    });
  }

  /* ---------- تصدير CSV (بيفتح في إكسل) ---------- */
  function exportCSV() {
    var list = orders();
    if (!list.length) { return; }
    var head = ["رقم الأوردر", "التاريخ", "الاسم", "الموبايل", "المحافظة", "العنوان", "المنتجات", "الإجمالي", "الشحن", "الحالة"];
    var lines = [head.join(",")];
    list.forEach(function (o) {
      var cells = [
        o.no, o.date, o.name, o.phone, o.gov, o.addr, o.items,
        (Number(o.total) || 0), (Number(o.ship) || 0), o.status
      ].map(function (v) {
        var s = String(v == null ? "" : v).replace(/"/g, '""');
        return '"' + s + '"';
      });
      lines.push(cells.join(","));
    });
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "masar-home-orders-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  /* ---------- تشغيل ---------- */
  $("#brandName").textContent = CFG.brand || "مسار هوم";
  $("#brandMark").textContent = String(CFG.brand || "م").trim().charAt(0);
  document.title = "إدارة المتجر — " + (CFG.brand || "مسار هوم");
  $("#gateBtn").addEventListener("click", tryGate);
  $("#code").addEventListener("keydown", function (e) { if (e.key === "Enter") { tryGate(); } });
  $("#csvBtn").addEventListener("click", exportCSV);
  $("#reloadBtn").addEventListener("click", render);

  var unlocked = false;
  try { unlocked = sessionStorage.getItem(LS_UNLOCK) === "1"; } catch (e) {}
  if (unlocked) { unlock(); }
})();
