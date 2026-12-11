/* Lab Bab 5: fungsi aktivasi (Subbab 5.7.2) dan dugaan Fermat (Subbab 5.7.3).
   Angka sama dengan Contoh 5.17 dan 5.18. Sengaja TIDAK memuat pemeriksa
   panah fungsi (WS-05 A1) maupun dugaan n^2 + n + 41 (WS-05 D1). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function angka(n, des) {            // koma desimal, minus asli
    var s = des === undefined ? String(Math.round(n * 1000) / 1000) : n.toFixed(des);
    s = s.replace(".", ",");
    if (/^-0(,0*)?$/.test(s)) s = s.slice(1);
    return s.replace("-", "−");
  }
  function ribuan(s) { return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) {
      if (k === "teks") d.textContent = atr[k]; else if (k === "html") d.innerHTML = atr[k]; else d.setAttribute(k, atr[k]);
    }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function sv(tag, atr) {
    var d = document.createElementNS(NS, tag);
    for (var k in atr || {}) d.setAttribute(k, atr[k]);
    return d;
  }
  function gaya() {
    if (document.getElementById("gaya-lab-b5")) return;
    var st = el("style", { id: "gaya-lab-b5" });
    st.textContent =
      ".b5-plot{width:100%;max-width:340px;height:auto;display:block;margin:0 auto}" +
      ".b5-plot .latar{fill:#FFFBF5;stroke:var(--garis)}" +
      ".b5-plot .sumbu{stroke:#CFC3B2;stroke-width:1.5}" +
      ".b5-plot .kurva{fill:none;stroke:var(--teal);stroke-width:3}" +
      ".b5-plot .titik1{fill:var(--oranye);stroke:#B85F00;stroke-width:2}" +
      ".b5-plot .titik2{fill:#fff;stroke:var(--oranye);stroke-width:3}" +
      ".b5-plot .bantu{stroke:var(--oranye);stroke-width:1.5;stroke-dasharray:4 3}" +
      ".b5-plot text{font-size:12px;fill:var(--abu)}" +
      ".b5-plot .buka{fill:#fff;stroke:var(--teal);stroke-width:2.5}" +
      ".b5-plot .tutup{fill:var(--teal)}" +
      ".b5-kartu{list-style:none;padding:0;margin:10px 0;display:grid;gap:8px}" +
      ".b5-kartu li{display:grid;grid-template-columns:3.2em 1fr;gap:2px 10px;align-items:baseline;" +
      "background:#FFFBF5;border:1.5px solid var(--garis);border-radius:10px;padding:8px 12px}" +
      ".b5-kartu li.lolos{border-color:#2E7D32;background:#EEF7EE}" +
      ".b5-kartu li.gagal{border-color:#C62828;background:#FDEEEE}" +
      ".b5-kartu .n{font-weight:800;color:var(--teal);grid-row:span 2}" +
      ".b5-kartu .nilai{font-variant-numeric:tabular-nums;word-break:break-all;font-weight:600}" +
      ".b5-kartu .hasil{font-size:.9rem}" +
      ".b5-kartu li.lolos .hasil{color:#1B5E20}.b5-kartu li.gagal .hasil{color:#8E1C1C;font-weight:700}";
    document.head.appendChild(st);
  }

  /* ---------------- Lab 1: fungsi aktivasi ---------------- */
  var AKTIVASI = {
    tangga: { nama: "Tangga", f: function (z) { return z > 0 ? 1 : 0; }, y: [-0.25, 1.25], des: 0 },
    relu: { nama: "ReLU", f: function (z) { return Math.max(0, z); }, y: [-0.5, 4.5] },
    sigmoid: { nama: "Sigmoid", f: function (z) { return 1 / (1 + Math.exp(-z)); }, y: [-0.25, 1.25], des: 3 }
  };

  function labAktivasi(akar) {
    var s = { fungsi: "tangga", z1: 1, z2: 2.5 };
    var L = 34, R = 310, T = 12, B = 200;             // area plot
    var px = function (z) { return L + (z + 4) / 8 * (R - L); };

    var pilih = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Fungsi aktivasi" });
    Object.keys(AKTIVASI).forEach(function (k) {
      var bt = el("button", { type: "button", "data-f": k, teks: AKTIVASI[k].nama });
      bt.addEventListener("click", function () { s.fungsi = k; gambar(); });
      pilih.appendChild(bt);
    });

    var plot = sv("svg", { viewBox: "0 0 320 222", "class": "b5-plot", role: "img",
      "aria-label": "Grafik fungsi aktivasi dengan dua titik masukan" });
    plot.appendChild(sv("rect", { x: L, y: T, width: R - L, height: B - T, "class": "latar" }));
    var gSumbu = sv("g"); plot.appendChild(gSumbu);
    var gKurva = sv("g"); plot.appendChild(gKurva);
    var bantu1 = sv("line", { "class": "bantu" }), bantu2 = sv("line", { "class": "bantu" });
    plot.appendChild(bantu1); plot.appendChild(bantu2);
    var t2 = sv("circle", { r: 7, "class": "titik2" }), t1 = sv("circle", { r: 6, "class": "titik1" });
    plot.appendChild(t2); plot.appendChild(t1);

    function slider(nama, label) {
      var inp = el("input", { type: "range", min: -4, max: 4, step: 0.5, value: s[nama], id: "b5-" + nama });
      var out = el("output", { "for": "b5-" + nama });
      inp.addEventListener("input", function () { s[nama] = parseFloat(inp.value); gambar(); });
      var lab = el("label", { "for": "b5-" + nama, html: label });
      return { baris: el("div", { "class": "lab-slider" }, [lab, inp, out]), inp: inp, out: out };
    }
    var sl = { z1: slider("z1", "z<sub>1</sub>"), z2: slider("z2", "z<sub>2</sub>") };

    var tabel = el("table", { "class": "lab-tabel" });
    tabel.innerHTML = "<thead><tr><th>z</th><th>tangga</th><th>ReLU</th><th>sigmoid</th></tr></thead>";
    var tbody = el("tbody"); tabel.appendChild(tbody);
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Pilih fungsi aktivasi:" }));
    akar.appendChild(pilih);
    akar.appendChild(el("p", { "class": "lab-langkah",
      teks: "2. Geser dua masukan z₁ dan z₂. Bisakah dua masukan berbeda memberi keluaran yang sama?" }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [plot, el("p", { "class": "lab-keterangan",
        teks: "Titik oranye penuh: z₁. Titik berongga: z₂. Garis putus-putus menunjukkan keluarannya." })]),
      el("div", { "class": "lab-kanan" }, [sl.z1.baris, sl.z2.baris, tabel, status])
    ]));

    function gambar() {
      var A = AKTIVASI[s.fungsi];
      var py = function (y) { return B - (y - A.y[0]) / (A.y[1] - A.y[0]) * (B - T); };
      [].forEach.call(pilih.children, function (bt) {
        bt.setAttribute("aria-pressed", bt.getAttribute("data-f") === s.fungsi ? "true" : "false");
      });
      ["z1", "z2"].forEach(function (k) { sl[k].inp.value = s[k]; sl[k].out.textContent = angka(s[k]); });

      // Sumbu dan label
      gSumbu.innerHTML = "";
      gSumbu.appendChild(sv("line", { x1: L, y1: py(0), x2: R, y2: py(0), "class": "sumbu" }));
      gSumbu.appendChild(sv("line", { x1: px(0), y1: T, x2: px(0), y2: B, "class": "sumbu" }));
      [-4, -2, 0, 2, 4].forEach(function (z) {
        var t = sv("text", { x: px(z), y: B + 16, "text-anchor": "middle" }); t.textContent = angka(z); gSumbu.appendChild(t);
      });
      (s.fungsi === "relu" ? [0, 2, 4] : [0, 1]).forEach(function (y) {
        var t = sv("text", { x: L - 6, y: py(y) + 4, "text-anchor": "end" }); t.textContent = angka(y); gSumbu.appendChild(t);
      });
      var tz = sv("text", { x: R, y: B + 16, "text-anchor": "end" }); tz.textContent = "z";
      gSumbu.appendChild(tz);

      // Kurva
      gKurva.innerHTML = "";
      if (s.fungsi === "tangga") {
        gKurva.appendChild(sv("line", { x1: px(-4), y1: py(0), x2: px(0), y2: py(0), "class": "kurva" }));
        gKurva.appendChild(sv("line", { x1: px(0), y1: py(1), x2: px(4), y2: py(1), "class": "kurva" }));
        gKurva.appendChild(sv("circle", { cx: px(0), cy: py(0), r: 4.5, "class": "tutup" }));
        gKurva.appendChild(sv("circle", { cx: px(0), cy: py(1), r: 4.5, "class": "buka" }));
      } else {
        var titik = [];
        for (var i = 0; i <= 160; i++) { var z = -4 + i / 20; titik.push(px(z) + "," + py(A.f(z))); }
        gKurva.appendChild(sv("polyline", { points: titik.join(" "), "class": "kurva" }));
      }

      var y1 = A.f(s.z1), y2 = A.f(s.z2);
      [[t1, bantu1, s.z1, y1], [t2, bantu2, s.z2, y2]].forEach(function (a) {
        a[0].setAttribute("cx", px(a[2])); a[0].setAttribute("cy", py(a[3]));
        a[1].setAttribute("x1", L); a[1].setAttribute("y1", py(a[3]));
        a[1].setAttribute("x2", px(a[2])); a[1].setAttribute("y2", py(a[3]));
      });

      tbody.innerHTML = "";
      [s.z1, s.z2].forEach(function (z) {
        var tr = el("tr");
        tr.innerHTML = "<td>" + angka(z) + "</td><td>" + AKTIVASI.tangga.f(z) + "</td><td>" +
          angka(AKTIVASI.relu.f(z)) + "</td><td>" + angka(AKTIVASI.sigmoid.f(z), 3) + "</td>";
        tbody.appendChild(tr);
      });

      var sama = Math.abs(y1 - y2) < 1e-12;
      if (s.z1 === s.z2) {
        status.className = "lab-status";
        status.textContent = "z₁ dan z₂ sama. Geser salah satunya.";
      } else if (sama) {
        status.className = "lab-status berhasil";
        status.textContent = "Ketemu! z₁ ≠ z₂, tetapi keluaran " + A.nama + " sama-sama " +
          angka(y1, A.des) + ". Dari keluaran itu kita tidak tahu z semula, jadi " + A.nama + " tidak injektif.";
      } else {
        status.className = "lab-status";
        status.textContent = "Keluaran berbeda: " + angka(y1, A.des) + " dan " + angka(y2, A.des) + "." +
          (s.fungsi === "sigmoid" ? " Sigmoid selalu naik, jadi masukan berbeda selalu memberi keluaran berbeda."
            : " Cari pasangan lain yang keluarannya sama.");
      }
    }
    gambar();
  }

  /* ---------------- Lab 2: dugaan Fermat ---------------- */
  function faktorTerkecil(m) {          // m < 2^53; cukup untuk n <= 5
    if (m % 2 === 0) return 2;
    for (var d = 3; d * d <= m; d += 2) if (m % d === 0) return d;
    return m;
  }

  function labFermat(akar) {
    var n = 0;
    var daftar = el("ol", { "class": "b5-kartu", "aria-live": "polite" });
    var tombol = el("button", { type: "button", "class": "tombol" });
    var ulang = el("button", { type: "button", "class": "tombol kedua", teks: "Ulangi dari awal", hidden: "" });
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var penutup = el("div", { "class": "catatan", hidden: "" });
    penutup.innerHTML = "<p>Lima kasus lolos, lalu kasus keenam gagal (Euler, 1732). Pengujian, sebanyak apa pun, " +
      "hanya menjamin kasus yang diuji. Bukti untuk <em>semua</em> <em>n</em> memerlukan induksi matematika: " +
      "basis induksi dan langkah induksi. Model AI juga begitu: lolos semua data uji belum berarti benar untuk semua masukan.</p>";

    akar.appendChild(el("p", { "class": "lab-langkah",
      html: "Fermat (1640) menduga bahwa 2<sup>2<sup><em>n</em></sup></sup> + 1 selalu prima. Uji satu per satu:" }));
    akar.appendChild(el("div", {}, [tombol, ulang]));
    akar.appendChild(daftar);
    akar.appendChild(status);
    akar.appendChild(penutup);

    function tampil() {
      tombol.textContent = "Uji n = " + n;
      tombol.hidden = n > 5;
      ulang.hidden = n === 0;
      penutup.hidden = n <= 5;
      if (n === 0) status.textContent = "Belum ada yang diuji.";
      else if (n <= 5) status.textContent = n + " dari " + n + " kasus lolos." +
        (n === 5 ? " Sudah terbukti untuk semua n? Uji satu kasus lagi." : "");
      else status.textContent = "5 kasus lolos, kasus ke-6 gagal. Dugaan Fermat salah.";
      status.className = "lab-status" + (n > 5 ? "" : "");
    }
    tombol.addEventListener("click", function () {
      var F = Math.pow(2, Math.pow(2, n)) + 1;
      var p = faktorTerkecil(F);
      var li = el("li", { "class": p === F ? "lolos" : "gagal" });
      li.appendChild(el("span", { "class": "n", teks: "n = " + n }));
      li.appendChild(el("span", { "class": "nilai", teks: ribuan(F) }));
      li.appendChild(el("span", { "class": "hasil", teks: p === F ? "✓ prima"
        : "✗ bukan prima: " + ribuan(p) + " × " + ribuan(F / p) }));
      daftar.appendChild(li);
      n++;
      tampil();
      if (n === 6) ulang.focus(); else tombol.focus();
    });
    ulang.addEventListener("click", function () { n = 0; daftar.innerHTML = ""; tampil(); tombol.focus(); });
    tampil();
  }

  function mulai() {
    gaya();
    document.querySelectorAll('[data-lab="b5-aktivasi"]').forEach(function (a) { a.innerHTML = ""; labAktivasi(a); });
    document.querySelectorAll('[data-lab="b5-fermat"]').forEach(function (a) { a.innerHTML = ""; labFermat(a); });
  }
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
