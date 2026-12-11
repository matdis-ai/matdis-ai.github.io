/* Lab Bab 2: tabel kebenaran otomatis (Subbab 2.3, 2.4) dan sistem pakar
   motor dengan penalaran maju (Subbab 2.8.1, Contoh 2.19).
   JavaScript biasa, tanpa library. */
(function () {
  "use strict";

  /* ================= fungsi murni (diuji dengan node) ================= */
  // Urutan operasi seperti buku (Subbab 2.2): ¬, ∧, ∨ (dan ⊕), →, ↔.
  // → dan ↔ dikelompokkan dari kanan.
  var SIMBOL = { not: "¬", and: "∧", or: "∨", xor: "⊕", imp: "→", iff: "↔" };
  var TINGKAT = { iff: 1, imp: 2, or: 3, xor: 3, and: 4 };

  function pecah(teks) {
    var t = [], i = 0, s = teks;
    var kata = { not: "not", tidak: "not", and: "and", dan: "and", or: "or", atau: "or", xor: "xor" };
    while (i < s.length) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      var dua = s.substr(i, 3), duaA = s.substr(i, 2);
      if (dua === "<->" || dua === "<=>") { t.push("iff"); i += 3; continue; }
      if (duaA === "->" || duaA === "=>") { t.push("imp"); i += 2; continue; }
      if (c === "↔") { t.push("iff"); i++; continue; }
      if (c === "→") { t.push("imp"); i++; continue; }
      if ("¬~!".indexOf(c) >= 0) { t.push("not"); i++; continue; }
      if ("∧&^".indexOf(c) >= 0) { t.push("and"); i++; continue; }
      if ("∨|".indexOf(c) >= 0) { t.push("or"); i++; continue; }
      if (c === "⊕") { t.push("xor"); i++; continue; }
      if (c === "(" || c === ")") { t.push(c); i++; continue; }
      var m = /^[A-Za-z]+/.exec(s.slice(i));
      if (m) {
        var w = m[0].toLowerCase();
        if (kata[w]) t.push(kata[w]);
        else if (w === "p" || w === "q" || w === "r") t.push({ v: w });
        else if (w === "v") t.push("or");
        else throw new Error("“" + m[0] + "” tidak dikenal. Pakai variabel p, q, r.");
        i += m[0].length; continue;
      }
      throw new Error("Simbol “" + c + "” tidak dikenal.");
    }
    return t;
  }

  function urai(teks) {
    var tok = pecah(teks), pos = 0;
    if (!tok.length) throw new Error("Ekspresi masih kosong.");
    function lihat() { return tok[pos]; }
    function biner(tk) {           // tingkat 1..4; tk 1 dan 2 dari kanan
      if (tk > 4) return unary();
      var kiri = biner(tk + 1);
      while (typeof lihat() === "string" && TINGKAT[lihat()] === tk) {
        var op = tok[pos++];
        var kanan = tk <= 2 ? biner(tk) : biner(tk + 1);
        kiri = { op: op, a: kiri, b: kanan };
        if (tk <= 2) break;
      }
      return kiri;
    }
    function unary() {
      var x = lihat();
      if (x === "not") { pos++; return { op: "not", a: unary() }; }
      if (x === "(") {
        pos++; var e = biner(1);
        if (lihat() !== ")") throw new Error("Kurung tutup “)” kurang.");
        pos++; return e;
      }
      if (x && x.v) { pos++; return x; }
      if (x === undefined) throw new Error("Ekspresi terpotong di akhir.");
      if (x === ")") throw new Error("Ada kurung tutup “)” yang tidak berpasangan.");
      throw new Error("Ada operator yang kurang operan di dekat “" + SIMBOL[x] + "”.");
    }
    var hasil = biner(1);
    if (pos < tok.length) throw new Error("Ada bagian yang tidak dapat dibaca setelah “" + tulis(hasil) + "”.");
    return hasil;
  }

  // Ke teks seperti gaya buku: setiap sub-ekspresi biner diberi kurung,
  // kecuali rantai operator yang sama untuk ∧, ∨, ⊕ (p ∧ q ∧ r).
  function tulis(n) {
    if (n.v) return n.v;
    if (n.op === "not") return SIMBOL.not + (n.a.v || n.a.op === "not" ? tulis(n.a) : "(" + tulis(n.a) + ")");
    function anak(c) {
      if (c.v || c.op === "not") return tulis(c);
      if (c.op === n.op && (n.op === "and" || n.op === "or" || n.op === "xor")) return tulis(c);
      return "(" + tulis(c) + ")";
    }
    return anak(n.a) + " " + SIMBOL[n.op] + " " + anak(n.b);
  }
  function nilai(n, v) {
    if (n.v) return v[n.v];
    var a = nilai(n.a, v);
    if (n.op === "not") return !a;
    var b = nilai(n.b, v);
    return { and: a && b, or: a || b, xor: a !== b, imp: !a || b, iff: a === b }[n.op];
  }
  function variabel(n, kumpul) {
    kumpul = kumpul || {};
    if (n.v) kumpul[n.v] = true; else { variabel(n.a, kumpul); if (n.b) variabel(n.b, kumpul); }
    return kumpul;
  }
  function bagian(n, daftar, ada) {   // sub-ekspresi (bukan variabel), dari dalam ke luar
    daftar = daftar || []; ada = ada || {};
    if (n.v) return daftar;
    bagian(n.a, daftar, ada); if (n.b) bagian(n.b, daftar, ada);
    var s = tulis(n);
    if (!ada[s]) { ada[s] = true; daftar.push(n); }
    return daftar;
  }
  function baris(vars) {             // B dulu, seperti tabel di buku
    var hasil = [], k = vars.length;
    for (var i = 0; i < (1 << k); i++) {
      var v = {};
      vars.forEach(function (x, j) { v[x] = !((i >> (k - 1 - j)) & 1); });
      hasil.push(v);
    }
    return hasil;
  }
  function tabel(teks, teks2) {
    var e1 = urai(teks), e2 = teks2 && teks2.trim() ? urai(teks2) : null;
    var kumpul = variabel(e1); if (e2) variabel(e2, kumpul);
    var vars = ["p", "q", "r"].filter(function (x) { return kumpul[x]; });
    var kolom = bagian(e1);
    var rows = baris(vars).map(function (v) {
      return { v: v, isi: kolom.map(function (c) { return nilai(c, v); }), akhir: nilai(e1, v), dua: e2 ? nilai(e2, v) : null };
    });
    var b = rows.filter(function (r) { return r.akhir; }).length;
    var jenis = b === rows.length ? "tautologi" : b === 0 ? "kontradiksi" : "kontingensi";
    var beda = e2 ? rows.filter(function (r) { return r.akhir !== r.dua; }).length : null;
    return { vars: vars, kolom: kolom.map(tulis), rows: rows, jenis: jenis, teks1: tulis(e1), teks2: e2 ? tulis(e2) : null, beda: beda };
  }

  // Sistem pakar Contoh 2.19: aturan PERSIS seperti buku dan contoh_2_8_sistem_pakar.py
  var ATURAN = [
    [["lampu mati", "klakson mati"], "aki lemah"],
    [["aki lemah"], "isi ulang aki"],
    [["bensin habis"], "isi bensin"],
    [["aki lemah", "starter berbunyi"], "periksa busi"]
  ];
  // Satu langkah = satu aturan yang dipakai, dengan urutan pemeriksaan sama
  // seperti program Python (while berubah: for aturan berurutan).
  function penalaranMaju(faktaAwal) {
    var fakta = faktaAwal.slice(), log = [], berubah = true, putaran = 0;
    while (berubah) {
      berubah = false; putaran++;
      ATURAN.forEach(function (a, i) {
        var syarat = a[0], hasil = a[1];
        if (syarat.every(function (s) { return fakta.indexOf(s) >= 0; }) && fakta.indexOf(hasil) < 0) {
          log.push({ aturan: i, putaran: putaran, teks: syarat.slice().sort().join(" + ") + " -> " + hasil });
          fakta.push(hasil); berubah = true;
        }
      });
    }
    return { log: log, fakta: fakta.slice().sort() };
  }

  if (typeof module !== "undefined") {
    module.exports = { urai: urai, tulis: tulis, tabel: tabel, penalaranMaju: penalaranMaju, ATURAN: ATURAN };
    return;
  }

  /* ================= bantuan DOM ================= */
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) {
      if (k === "teks") d.textContent = atr[k]; else d.setAttribute(k, atr[k]);
    }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function huruf(b) { return b ? "B" : "S"; }
  function gaya() {
    if (document.getElementById("gaya-b2")) return;
    var s = el("style", { id: "gaya-b2" });
    s.textContent =
      ".b2-input{width:100%;font:inherit;font-size:1.05rem;padding:8px 12px;border:1.5px solid var(--teal);border-radius:10px;background:#fff;color:var(--tinta)}" +
      ".b2-input:focus{outline:3px solid var(--amber);outline-offset:1px}" +
      ".b2-label{display:block;font-weight:700;color:var(--teal);margin:10px 0 4px}" +
      ".b2-papan{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}" +
      ".b2-papan button{font:inherit;font-weight:700;min-width:2.6em;padding:6px 8px;border-radius:8px;cursor:pointer;border:1.5px solid var(--teal);background:#fff;color:var(--teal)}" +
      ".b2-papan button:hover{background:var(--teal);color:#fff}" +
      ".b2-gulir{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
      ".b2-tabel td.B{color:var(--teal);font-weight:800}.b2-tabel td.S{color:var(--abu)}" +
      ".b2-tabel th.akhir,.b2-tabel td.akhir{background:#FFF1DE}" +
      ".b2-tabel th{white-space:nowrap}" +
      ".b2-salah{color:#C62828;font-weight:700;margin:6px 0}" +
      ".b2-fakta{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}" +
      ".b2-fakta label{display:flex;align-items:center;gap:6px;border:1.5px solid var(--garis);background:#FFFBF5;border-radius:99px;padding:5px 12px;cursor:pointer}" +
      ".b2-fakta input{accent-color:var(--oranye);width:18px;height:18px}" +
      ".b2-aturan{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px;counter-reset:at}" +
      ".b2-aturan li{border:1.5px solid var(--garis);border-radius:10px;padding:7px 12px;background:#fff;transition:background .2s,border-color .2s}" +
      ".b2-aturan li::before{counter-increment:at;content:\"Aturan \" counter(at) \". \";font-weight:800;color:var(--teal)}" +
      ".b2-aturan li.pakai{border-color:#2E7D32;background:#EEF7EE}" +
      ".b2-aturan li.baru{border-color:var(--oranye);background:#FFF1DE}" +
      ".b2-daftar{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}" +
      ".b2-daftar span{border-radius:99px;padding:4px 12px;background:#F3ECE2;font-weight:600}" +
      ".b2-daftar span.baru{background:var(--oranye);color:#fff}" +
      ".b2-log{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem;background:#123335;color:#F4EBDD;border-radius:10px;padding:10px 14px;margin:8px 0;white-space:pre-wrap;min-height:2.5em}" +
      ".b2-tombol{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}" +
      ".b2-tombol .tombol{margin:0}";
    document.head.appendChild(s);
  }

  /* ================= Lab 1: tabel kebenaran ================= */
  var CONTOH = [
    ["Contoh 2.6(c)", "((p → q) ∧ p) → q", ""],
    ["XOR, Contoh 2.15", "(p ∨ q) ∧ ¬(p ∧ q)", "p ⊕ q"],
    ["Contoh 2.7 dan 2.16", "¬(p ∨ (¬p ∧ q))", "¬p ∧ ¬q"],
    ["Tiga variabel", "(p → q) ∧ (q → r)", ""]
  ];
  function labTabel(akar) {
    var in1 = el("input", { "class": "b2-input", id: "b2-e1", type: "text", autocomplete: "off", spellcheck: "false",
      autocapitalize: "off", value: CONTOH[0][1] });
    var in2 = el("input", { "class": "b2-input", id: "b2-e2", type: "text", autocomplete: "off", spellcheck: "false",
      autocapitalize: "off", placeholder: "boleh dikosongkan" });
    var aktif = in1;
    [in1, in2].forEach(function (x) {
      x.addEventListener("focus", function () { aktif = x; });
      x.addEventListener("input", gambar);
    });

    var papan = el("div", { "class": "b2-papan", role: "group", "aria-label": "Sisipkan simbol" });
    [["¬", "negasi"], ["∧", "dan"], ["∨", "atau"], ["⊕", "XOR"], ["→", "implikasi"],
      ["↔", "biimplikasi"], ["(", "kurung buka"], [")", "kurung tutup"], ["p", "p"], ["q", "q"], ["r", "r"], ["⌫", "hapus satu"]]
      .forEach(function (s) {
        var b = el("button", { type: "button", "aria-label": s[1], teks: s[0] });
        b.addEventListener("mousedown", function (ev) { ev.preventDefault(); });   // fokus tetap di kotak
        b.addEventListener("click", function () { sisip(s[0]); });
        papan.appendChild(b);
      });
    function sisip(sim) {
      var x = aktif, a = x.selectionStart == null ? x.value.length : x.selectionStart, z = x.selectionEnd == null ? a : x.selectionEnd;
      if (sim === "⌫") {
        if (a === z && a > 0) a--;
        x.value = x.value.slice(0, a) + x.value.slice(z); z = a;
      } else {
        var t = /[∧∨⊕→↔]/.test(sim) ? " " + sim + " " : sim;
        x.value = x.value.slice(0, a) + t + x.value.slice(z); a = z = a + t.length;
      }
      x.focus(); x.setSelectionRange(a, z); gambar();
    }

    var pilihan = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Contoh dari buku" });
    CONTOH.forEach(function (c) {
      var b = el("button", { type: "button", teks: c[0] });
      b.addEventListener("click", function () { in1.value = c[1]; in2.value = c[2]; gambar(); });
      pilihan.appendChild(b);
    });

    var pesan = el("p", { "class": "b2-salah", "aria-live": "polite" });
    var wadah = el("div", { "class": "b2-gulir" });
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var status2 = el("p", { "class": "lab-status", "aria-live": "polite" });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "Ketik ekspresi dengan variabel p, q, r, atau pilih contoh dari buku:" }));
    akar.appendChild(pilihan);
    akar.appendChild(el("label", { "class": "b2-label", "for": "b2-e1", teks: "Ekspresi" }));
    akar.appendChild(in1);
    akar.appendChild(el("label", { "class": "b2-label", "for": "b2-e2", teks: "Ekspresi kedua untuk dicek ekuivalen (pilihan)" }));
    akar.appendChild(in2);
    akar.appendChild(papan);
    akar.appendChild(el("p", { "class": "lab-keterangan",
      teks: "Dari papan ketik juga bisa: ~ atau ! (negasi), & (dan), | (atau), xor, -> (implikasi), <-> (biimplikasi). Urutan pengerjaan seperti Subbab 2.2: ¬, ∧, ∨, →, ↔." }));
    akar.appendChild(pesan);
    akar.appendChild(wadah);
    akar.appendChild(status);
    akar.appendChild(status2);

    function gambar() {
      pesan.textContent = ""; wadah.innerHTML = ""; status.textContent = ""; status2.textContent = "";
      status.className = "lab-status"; status2.className = "lab-status";
      var h;
      try { h = tabel(in1.value, in2.value); } catch (err) { pesan.textContent = err.message; return; }
      var t = el("table", { "class": "lab-tabel b2-tabel" });
      var kep = "<thead><tr>" + h.vars.map(function (v) { return "<th>" + v + "</th>"; }).join("") +
        h.kolom.map(function (c, i) { return "<th" + (i === h.kolom.length - 1 ? " class=\"akhir\"" : "") + ">" + esc(c) + "</th>"; }).join("") +
        (h.teks2 ? "<th>" + esc(h.teks2) + "</th><th></th>" : "") + "</tr></thead>";
      t.innerHTML = kep;
      var tb = el("tbody");
      h.rows.forEach(function (r) {
        var tr = el("tr", { "class": h.teks2 ? (r.akhir === r.dua ? "cocok" : "beda") : "" });
        tr.innerHTML = h.vars.map(function (v) { return "<td class=\"" + huruf(r.v[v]) + "\">" + huruf(r.v[v]) + "</td>"; }).join("") +
          r.isi.map(function (x, i) { return "<td class=\"" + huruf(x) + (i === r.isi.length - 1 ? " akhir" : "") + "\">" + huruf(x) + "</td>"; }).join("") +
          (h.teks2 ? "<td class=\"" + huruf(r.dua) + "\">" + huruf(r.dua) + "</td><td>" + (r.akhir === r.dua ? "✓" : "✗") + "</td>" : "");
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      wadah.appendChild(t);
      if (!h.kolom.length) {
        status.textContent = "Ekspresi ini hanya satu variabel. Tambahkan operator untuk membuat proposisi majemuk.";
      } else {
        status.textContent = h.rows.length + " baris (2" + ["", "¹", "²", "³"][h.vars.length] + " untuk " + h.vars.length +
          " variabel). " + h.teks1 + " adalah " + h.jenis.toUpperCase() + ": " +
          { tautologi: "bernilai B di semua baris.", kontradiksi: "bernilai S di semua baris.", kontingensi: "ada baris B dan ada baris S." }[h.jenis];
        if (h.jenis === "tautologi") status.className = "lab-status berhasil";
      }
      if (h.teks2) {
        if (h.beda === 0) { status2.textContent = "Kedua ekspresi EKUIVALEN: nilainya sama di setiap baris."; status2.className = "lab-status berhasil"; }
        else status2.textContent = "Kedua ekspresi TIDAK ekuivalen: berbeda di " + h.beda + " baris (bertanda ✗). Satu baris saja sudah cukup untuk membuktikannya.";
      }
    }
    gambar();
  }

  /* ================= Lab 2: sistem pakar ================= */
  var LAPORAN = ["lampu mati", "klakson mati", "bensin habis", "starter berbunyi"];
  function labPakar(akar) {
    var centang = {};
    var kotakFakta = el("div", { "class": "b2-fakta", role: "group", "aria-label": "Fakta yang dilaporkan pelanggan" });
    LAPORAN.forEach(function (f, i) {
      var c = el("input", { type: "checkbox", id: "b2-f" + i });
      if (i < 2) c.checked = true;                       // Contoh 2.19: lampu mati dan klakson mati
      c.addEventListener("change", ulang);
      centang[f] = c;
      kotakFakta.appendChild(el("label", { "for": "b2-f" + i }, [c, document.createTextNode(f)]));
    });
    var daftarAturan = el("ol", { "class": "b2-aturan" });
    var liAturan = ATURAN.map(function (a) {
      var li = el("li", { teks: "Jika " + a[0].join(" dan ") + ", maka " + a[1] + "." });
      daftarAturan.appendChild(li); return li;
    });
    var daftarFakta = el("div", { "class": "b2-daftar", "aria-live": "polite" });
    var log = el("pre", { "class": "b2-log", "aria-live": "polite" });
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var tLangkah = el("button", { type: "button", "class": "tombol", teks: "Langkah berikutnya" });
    var tSemua = el("button", { type: "button", "class": "tombol kedua", teks: "Jalankan sampai selesai" });
    var tUlang = el("button", { type: "button", "class": "tombol kedua", teks: "Ulang" });
    tLangkah.addEventListener("click", function () { if (k < hasil.log.length) { k++; gambar(); } else { selesai = true; gambar(); } });
    tSemua.addEventListener("click", function () { k = hasil.log.length; selesai = true; gambar(); });
    tUlang.addEventListener("click", ulang);

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Centang keluhan yang dilaporkan pelanggan (fakta awal):" }));
    akar.appendChild(kotakFakta);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Basis pengetahuan bengkel (Contoh 2.19):" }));
    akar.appendChild(daftarAturan);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "3. Jalankan penalaran maju satu langkah demi satu langkah:" }));
    akar.appendChild(el("div", { "class": "b2-tombol" }, [tLangkah, tSemua, tUlang]));
    akar.appendChild(el("p", { "class": "b2-label", teks: "Daftar fakta" }));
    akar.appendChild(daftarFakta);
    akar.appendChild(el("p", { "class": "b2-label", teks: "Jejak penalaran (sama dengan keluaran program Contoh 2.19)" }));
    akar.appendChild(log);
    akar.appendChild(status);

    var hasil, k, selesai, awal;
    function ulang() {
      awal = LAPORAN.filter(function (f) { return centang[f].checked; });
      hasil = penalaranMaju(awal); k = 0; selesai = false; gambar();
    }
    function gambar() {
      var dipakai = hasil.log.slice(0, k);
      var fakta = awal.concat(dipakai.map(function (l) { return ATURAN[l.aturan][1]; }));
      var terakhir = k > 0 ? dipakai[k - 1].aturan : -1;
      liAturan.forEach(function (li, i) {
        var pakai = dipakai.some(function (l) { return l.aturan === i; });
        li.className = i === terakhir ? "baru" : pakai ? "pakai" : "";
      });
      daftarFakta.innerHTML = "";
      if (!fakta.length) daftarFakta.appendChild(el("span", { teks: "(belum ada fakta)" }));
      fakta.slice().sort().forEach(function (f) {
        daftarFakta.appendChild(el("span", { "class": k > 0 && f === ATURAN[terakhir][1] ? "baru" : "", teks: f }));
      });
      log.textContent = dipakai.map(function (l) { return l.teks; }).join("\n") || "(belum ada aturan yang dipakai)";
      status.className = "lab-status";
      var habis = k >= hasil.log.length, berhenti = habis && (selesai || k > 0);
      tLangkah.disabled = berhenti;
      var pesan = "";
      if (k > 0) pesan = "Aturan " + (terakhir + 1) + " dipakai (modus ponens): semua syaratnya ada di daftar fakta, jadi “" +
        ATURAN[terakhir][1] + "” ditambahkan. ";
      if (berhenti) {
        var saran = fakta.filter(function (f) { return /^(isi|periksa)/.test(f); });
        pesan += "Tidak ada aturan lagi yang dapat menambah fakta baru, jadi sistem berhenti. " +
          (saran.length ? "Saran sistem: " + saran.join(", ") + "." : "Sistem tidak dapat memberi saran dari fakta ini.");
        if (saran.length) status.className = "lab-status berhasil";
      }
      if (!pesan) pesan = "Tekan “Langkah berikutnya”. Sistem mencari aturan yang semua syaratnya sudah ada di daftar fakta.";
      status.textContent = pesan;
    }
    ulang();
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function mulai() {
    gaya();
    document.querySelectorAll('[data-lab="b2-tabel"]').forEach(function (a) { a.innerHTML = ""; labTabel(a); });
    document.querySelectorAll('[data-lab="b2-pakar"]').forEach(function (a) { a.innerHTML = ""; labPakar(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
