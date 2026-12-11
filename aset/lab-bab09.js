/* Lab Bab 9: rute evakuasi banjir (Subbab 9.4, Gambar 9.2) dan kekuatan
   kata sandi (Subbab 9.3). Angka mengikuti Contoh 9.6, 9.7, 9.8, dan 9.9. */
(function () {
  "use strict";

  /* ---------- Bagian murni (diuji dengan node) ---------- */
  var JALAN = [["R", "A", 3], ["R", "B", 5], ["A", "C", 4], ["B", "C", 3],
               ["A", "D", 7], ["C", "D", 2], ["C", "P", 6], ["D", "P", 3]];
  var POSISI = { R: [58, 230], A: [318, 57], B: [318, 405], C: [578, 230], D: [838, 57], P: [838, 405] };

  function kunciSisi(u, v) { return u < v ? u + "–" + v : v + "–" + u; }

  /* Dijkstra dari R ke P tanpa ruas yang ditutup. null jika P tidak terjangkau. */
  function ruteTercepat(tutup) {
    var simpul = Object.keys(POSISI).sort(), adj = {}, jarak = {}, induk = {}, selesai = {};
    simpul.forEach(function (v) { adj[v] = []; jarak[v] = Infinity; });
    JALAN.forEach(function (j) {
      if (tutup[kunciSisi(j[0], j[1])]) return;
      adj[j[0]].push([j[1], j[2]]); adj[j[1]].push([j[0], j[2]]);
    });
    jarak.R = 0;
    for (;;) {
      var u = null;
      simpul.forEach(function (v) { if (!selesai[v] && jarak[v] < Infinity && (u === null || jarak[v] < jarak[u])) u = v; });
      if (u === null) break;
      selesai[u] = true;
      adj[u].forEach(function (p) {
        if (!selesai[p[0]] && jarak[u] + p[1] < jarak[p[0]]) { jarak[p[0]] = jarak[u] + p[1]; induk[p[0]] = u; }
      });
    }
    if (jarak.P === Infinity) return null;
    var jalur = ["P"];
    while (jalur[0] !== "R") jalur.unshift(induk[jalur[0]]);
    return { jalur: jalur, menit: jarak.P };
  }

  var TEBAKAN_PER_DETIK = 1e10;              // asumsi buku (Subbab 9.3.2)
  var DETIK_PER_TAHUN = 365.25 * 24 * 3600;

  function ribuan(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function koma(x, d) { return x.toFixed(d).replace(".", ","); }
  function ilmiah(x) {                        // "2,18 × 10^14" (HTML)
    if (x < 1e9) return ribuan(x);
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e);
    if (m >= 9.995) { m /= 10; e += 1; }
    return koma(m, 2) + " × 10<sup>" + e + "</sup>";
  }
  function lama(banyak) {                     // teks HTML lama penebakan
    var d = banyak / TEBAKAN_PER_DETIK;
    if (d < 0.0001) return "kurang dari 0,0001 detik";
    if (d < 1) return koma(d, 4) + " detik";
    if (d < 60) return koma(d, 1) + " detik";
    if (d < 3600) return koma(d / 60, 1) + " menit";
    if (d < 86400) return koma(d / 3600, 1) + " jam";
    if (d < DETIK_PER_TAHUN) return koma(d / 86400, 1) + " hari";
    var th = d / DETIK_PER_TAHUN;
    return (th < 1e9 ? ribuan(th) : ilmiah(th)) + " tahun";
  }
  /* Aturan Contoh 9.7: p dan (q atau r) */
  function aturan(s) {
    var p = s.length >= 12, q = /[0-9]/.test(s), r = /[A-Z]/.test(s);
    return { p: p, q: q, r: r, hasil: p && (q || r) };
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { ruteTercepat: ruteTercepat, kunciSisi: kunciSisi, lama: lama, ilmiah: ilmiah, aturan: aturan };
  }
  if (typeof document === "undefined") return;

  /* ---------- Tampilan ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) { if (k === "teks") d.textContent = atr[k]; else d.setAttribute(k, atr[k]); }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function sv(tag, atr) {
    var d = document.createElementNS(NS, tag);
    for (var k in atr || {}) d.setAttribute(k, atr[k]);
    return d;
  }
  function gaya() {
    if (document.getElementById("gaya-b9")) return;
    var s = document.createElement("style");
    s.id = "gaya-b9";
    s.textContent =
      ".b9-peta{width:100%;max-width:440px;height:auto;display:block;margin:0 auto}" +
      ".b9-peta .ruas{cursor:pointer;outline:none}" +
      ".b9-peta .ruas .kena{stroke:transparent;stroke-width:44}" +
      ".b9-peta .ruas .garis{stroke:#9AA6A4;stroke-width:8}" +
      ".b9-peta .ruas.rute .garis{stroke:var(--oranye);stroke-width:14}" +
      ".b9-peta .ruas.tutup .garis{stroke:#5C8FC9;stroke-width:8;stroke-dasharray:14 10}" +
      ".b9-peta .ruas:hover .garis,.b9-peta .ruas:focus-visible .garis{stroke-width:16}" +
      ".b9-peta .ruas:focus-visible .kena{stroke:rgba(248,141,27,.25)}" +
      ".b9-peta .ruas text{font-size:30px;font-weight:700;fill:var(--teal);paint-order:stroke;stroke:#FFFBF5;stroke-width:10px}" +
      ".b9-peta .ruas.tutup text{fill:#2E5E95}" +
      ".b9-peta .simpul circle{fill:var(--teal)}" +
      ".b9-peta .simpul.ujung circle{fill:var(--amber)}" +
      ".b9-peta .simpul text{font-size:32px;font-weight:800;fill:#fff;pointer-events:none}" +
      ".b9-peta .simpul.ujung text{fill:var(--teal)}" +
      ".b9-chip{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}" +
      ".b9-chip button{font:inherit;font-size:.85rem;font-weight:700;cursor:pointer;color:var(--teal);background:#fff;" +
      "border:1.5px solid var(--teal);border-radius:99px;padding:4px 12px}" +
      ".b9-chip button[aria-pressed=\"true\"]{background:#E6EEF8;border-color:#5C8FC9;color:#2E5E95;text-decoration:line-through}" +
      ".b9-rute{font-size:1.1rem;font-weight:800;color:var(--teal);margin:6px 0}" +
      ".b9-cek{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px 12px;margin:6px 0 10px}" +
      ".b9-cek label{display:flex;gap:8px;align-items:center;font-weight:600;cursor:pointer}" +
      ".b9-cek input{accent-color:var(--oranye);width:18px;height:18px}" +
      ".b9-angka{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:10px 0;align-items:baseline}" +
      ".b9-angka dt{color:var(--abu);font-size:.9rem}" +
      ".b9-angka dd{margin:0;font-weight:800;color:var(--teal)}" +
      ".b9-angka dd.besar{font-size:1.25rem;color:var(--oranye)}" +
      ".b9-masuk{font:inherit;width:100%;border:1.5px solid var(--teal);border-radius:8px;padding:8px 10px;background:#fff}" +
      ".b9-bs{display:inline-block;min-width:1.6em;text-align:center;font-weight:800;border-radius:6px;padding:0 6px}" +
      ".b9-bs.B{background:#EEF7EE;color:#1B5E20}.b9-bs.S{background:#FDEEEE;color:#8E1C1C}";
    document.head.appendChild(s);
  }

  /* ---- Lab 1: rute evakuasi ---- */
  function labEvakuasi(akar) {
    gaya();
    var tutup = {}, NORMAL = ruteTercepat({}).menit;

    var svg = sv("svg", { viewBox: "0 0 900 462", "class": "b9-peta", role: "group",
      "aria-label": "Peta jalan dari rumah R ke posko P. Ketuk sebuah ruas jalan untuk menutup atau membukanya." });
    var ruas = {};
    JALAN.forEach(function (j) {
      var a = POSISI[j[0]], b = POSISI[j[1]], k = kunciSisi(j[0], j[1]);
      var g = sv("g", { "class": "ruas", tabindex: "0", role: "button", "aria-pressed": "false",
        "aria-label": "Jalan " + k + ", " + j[2] + " menit" });
      g.appendChild(sv("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "class": "kena" }));
      g.appendChild(sv("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "class": "garis" }));
      var t = sv("text", { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 12, "text-anchor": "middle" });
      t.textContent = j[2];
      g.appendChild(t);
      var ganti = function () { tutup[k] = !tutup[k]; gambar(); };
      g.addEventListener("click", ganti);
      g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ganti(); } });
      svg.appendChild(g); ruas[k] = g;
    });
    Object.keys(POSISI).forEach(function (v) {
      var p = POSISI[v], g = sv("g", { "class": "simpul" + (v === "R" || v === "P" ? " ujung" : "") });
      g.appendChild(sv("circle", { cx: p[0], cy: p[1], r: 40 }));
      var t = sv("text", { x: p[0], y: p[1] + 11, "text-anchor": "middle" }); t.textContent = v;
      g.appendChild(t); svg.appendChild(g);
    });

    var chip = el("div", { "class": "b9-chip", role: "group", "aria-label": "Daftar ruas jalan" });
    var tombolChip = {};
    JALAN.forEach(function (j) {
      var k = kunciSisi(j[0], j[1]);
      var b = el("button", { type: "button", "aria-pressed": "false", teks: k + " · " + j[2] + " mnt" });
      b.addEventListener("click", function () { tutup[k] = !tutup[k]; gambar(); });
      chip.appendChild(b); tombolChip[k] = b;
    });

    var hasil = el("div", { "aria-live": "polite" });
    var tBuka = el("button", { type: "button", "class": "tombol kedua", teks: "Buka semua jalan" });
    var tBanjir = el("button", { type: "button", "class": "tombol kedua", teks: "Skenario Contoh 9.9" });
    tBuka.addEventListener("click", function () { tutup = {}; gambar(); });
    tBanjir.addEventListener("click", function () { tutup = {}; tutup["A–C"] = true; tutup["D–P"] = true; gambar(); });

    akar.appendChild(el("p", { "class": "lab-langkah",
      teks: "Ketuk ruas jalan di peta (atau di daftar) untuk menandainya tergenang. Rute tercepat dari rumah R ke posko P langsung dihitung ulang dengan algoritma Dijkstra." }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [svg, el("p", { "class": "lab-keterangan",
        teks: "Angka pada ruas: lama berjalan kaki (menit). Garis oranye tebal: rute tercepat. Garis biru putus-putus: jalan tergenang." })]),
      el("div", { "class": "lab-kanan" }, [chip, hasil, el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;margin-top:8px" }, [tBuka, tBanjir])])
    ]));

    function gambar() {
      var r = ruteTercepat(tutup), dipakai = {};
      if (r) for (var i = 1; i < r.jalur.length; i++) dipakai[kunciSisi(r.jalur[i - 1], r.jalur[i])] = true;
      Object.keys(ruas).forEach(function (k) {
        ruas[k].setAttribute("class", "ruas" + (tutup[k] ? " tutup" : dipakai[k] ? " rute" : ""));
        ruas[k].setAttribute("aria-pressed", tutup[k] ? "true" : "false");
        tombolChip[k].setAttribute("aria-pressed", tutup[k] ? "true" : "false");
      });
      var nTutup = Object.keys(tutup).filter(function (k) { return tutup[k]; }).length;
      if (r) {
        var beda = r.menit - NORMAL;
        hasil.innerHTML = "<p class=\"lab-status berhasil\">Posko terjangkau.</p>" +
          "<p class=\"b9-rute\">" + r.jalur.join("–") + " · " + r.menit + " menit</p>" +
          "<p>" + (nTutup === 0 ? "Ini rute hari biasa, sama dengan Contoh 9.8."
            : beda === 0 ? "Sama cepat dengan hari biasa (" + NORMAL + " menit)."
              : beda + " menit lebih lama daripada hari biasa (" + NORMAL + " menit).") + "</p>";
      } else {
        hasil.innerHTML = "<p class=\"lab-status\" style=\"color:#C62828\">Posko tidak terjangkau.</p>" +
          "<div class=\"catatan\"><p>Tidak ada lagi lintasan dari R ke P: graf menjadi <strong>tidak terhubung</strong>. " +
          "Program tidak dapat “mencari jalan lain” jika memang tidak ada jalan. Keputusannya diambil manusia, " +
          "misalnya mengirim perahu karet atau mengarahkan warga ke posko lain (Subbab 9.4.4).</p></div>";
      }
    }
    gambar();
  }

  /* ---- Lab 2: kekuatan kata sandi ---- */
  var JENIS = [["kecil", "Huruf kecil (26)", 26], ["besar", "Huruf besar (26)", 26],
               ["angka", "Angka (10)", 10], ["simbol", "Tanda baca (32)", 32]];

  function labSandi(akar) {
    gaya();
    var s = { mode: "karakter", pakai: { kecil: true, besar: true, angka: true, simbol: false }, n: 8, kata: 4 };

    var pilih = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Jenis kata sandi" });
    [["karakter", "Karakter acak"], ["kata", "Frasa sandi (kata acak)"]].forEach(function (p) {
      var b = el("button", { type: "button", "data-m": p[0], teks: p[1] });
      b.addEventListener("click", function () { s.mode = p[0]; gambar(); });
      pilih.appendChild(b);
    });

    var cek = el("div", { "class": "b9-cek", role: "group", "aria-label": "Jenis simbol" });
    JENIS.forEach(function (j) {
      var inp = el("input", { type: "checkbox", id: "b9-" + j[0] });
      if (s.pakai[j[0]]) inp.checked = true;
      inp.addEventListener("change", function () { s.pakai[j[0]] = inp.checked; gambar(); });
      cek.appendChild(el("label", { "for": "b9-" + j[0] }, [inp, document.createTextNode(j[1])]));
    });

    function slider(id, label, min, max, kunci) {
      var inp = el("input", { type: "range", min: min, max: max, step: 1, value: s[kunci], id: id });
      var out = el("output", { "for": id });
      inp.addEventListener("input", function () { s[kunci] = parseInt(inp.value, 10); gambar(); });
      var lab = el("label", { "for": id, teks: label });
      var baris = el("div", { "class": "lab-slider", style: "grid-template-columns:7.5em 1fr 2.5em" }, [lab, inp, out]);
      return { baris: baris, out: out };
    }
    var slN = slider("b9-n", "Panjang", 1, 24, "n");
    var slK = slider("b9-kata", "Banyak kata", 1, 8, "kata");
    var kotakKarakter = el("div", {}, [cek, slN.baris]);
    var kotakKata = el("div", {}, [el("p", { teks: "Setiap kata dipilih acak dari daftar 7776 kata, seperti frasa sandi pada Contoh 9.7." }), slK.baris]);

    var angka = el("dl", { "class": "b9-angka", "aria-live": "polite" });
    var catatan = el("p", { "class": "lab-keterangan" });

    var masuk = el("input", { type: "text", "class": "b9-masuk", id: "b9-coba", autocomplete: "off", autocapitalize: "off",
      spellcheck: "false", placeholder: "misalnya JalanJalanKePasar" });
    var hasilAturan = el("div", { "aria-live": "polite" });
    masuk.addEventListener("input", periksa);

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Pilih jenis kata sandi:" }));
    akar.appendChild(pilih);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Atur simbol dan panjangnya:" }));
    akar.appendChild(kotakKarakter);
    akar.appendChild(kotakKata);
    akar.appendChild(angka);
    akar.appendChild(catatan);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "3. Periksa bentuk sebuah kata sandi dengan aturan Contoh 9.7:" }));
    akar.appendChild(el("label", { "for": "b9-coba", "class": "lab-keterangan", style: "display:block;margin-bottom:6px",
      teks: "Jangan ketik kata sandi asli Anda. Semua dihitung di browser dan tidak dikirim ke mana pun." }));
    akar.appendChild(masuk);
    akar.appendChild(hasilAturan);

    function gambar() {
      [].forEach.call(pilih.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === s.mode ? "true" : "false"); });
      kotakKarakter.hidden = s.mode !== "karakter";
      kotakKata.hidden = s.mode !== "kata";
      slN.out.textContent = s.n; slK.out.textContent = s.kata;
      var m, n, satuan;
      if (s.mode === "karakter") {
        m = JENIS.reduce(function (t, j) { return t + (s.pakai[j[0]] ? j[2] : 0); }, 0);
        n = s.n; satuan = "karakter";
      } else { m = 7776; n = s.kata; satuan = "kata"; }
      if (!m) {
        angka.innerHTML = "<dt>Banyak simbol</dt><dd>0</dd>";
        catatan.textContent = "Pilih paling sedikit satu jenis simbol.";
        return;
      }
      var banyak = Math.pow(m, n);
      angka.innerHTML =
        "<dt>Banyak " + (s.mode === "kata" ? "kata di daftar" : "simbol") + "</dt><dd>m = " + ribuan(m) + "</dd>" +
        "<dt>Panjang</dt><dd>n = " + n + " " + satuan + "</dd>" +
        "<dt>Banyak kemungkinan</dt><dd>m<sup>n</sup> = " + ribuan(m) + "<sup>" + n + "</sup> ≈ " + ilmiah(banyak) + "</dd>" +
        "<dt>Habis dicoba dalam</dt><dd class=\"besar\">" + lama(banyak) + "</dd>";
      catatan.innerHTML = "Asumsi: penyerang mencoba 10<sup>10</sup> tebakan per detik (Subbab 9.3.2). Menambah satu " + satuan +
        " mengalikan banyak kemungkinan dengan " + ribuan(m) + ", bukan menambahnya. Hitungan ini hanya berlaku jika setiap " +
        satuan + " dipilih <strong>acak</strong>; kata sandi dari kata atau tanggal yang umum ditebak jauh lebih cepat (Subbab 9.3.4).";
    }

    function bs(b) { return "<span class=\"b9-bs " + (b ? "B" : "S") + "\">" + (b ? "B" : "S") + "</span>"; }
    function periksa() {
      var t = masuk.value;
      if (!t) { hasilAturan.innerHTML = ""; return; }
      var a = aturan(t);
      hasilAturan.innerHTML = "<table class=\"lab-tabel\"><thead><tr><th>Panjang</th><th>p: panjang ≥ 12</th>" +
        "<th>q: ada angka</th><th>r: ada huruf besar</th><th>p ∧ (q ∨ r)</th></tr></thead><tbody><tr><td>" + t.length +
        "</td><td>" + bs(a.p) + "</td><td>" + bs(a.q) + "</td><td>" + bs(a.r) + "</td><td>" + bs(a.hasil) + "</td></tr></tbody></table>" +
        "<p class=\"lab-status" + (a.hasil ? " berhasil" : "") + "\">" + (a.hasil ? "Diterima oleh aturan ini." : "Ditolak oleh aturan ini.") +
        "</p><p class=\"lab-keterangan\">Aturan hanya memeriksa <strong>bentuk</strong>, bukan keacakan. Kata sandi yang lolos aturan belum tentu sulit ditebak.</p>";
    }
    gambar();
  }

  function pasang() {
    document.querySelectorAll('[data-lab="b9-evakuasi"]').forEach(function (a) { a.innerHTML = ""; labEvakuasi(a); });
    document.querySelectorAll('[data-lab="b9-sandi"]').forEach(function (a) { a.innerHTML = ""; labSandi(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang); else pasang();
})();
