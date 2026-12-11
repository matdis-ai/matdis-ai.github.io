/* Lab Bab 1: teks menjadi bit (Subbab 1.2, Contoh 1.6) dan kalimat menjadi
   angka (Subbab 1.5.1, Contoh 1.8). JavaScript biasa, tanpa library. */
(function () {
  "use strict";

  /* ---------- fungsi murni (diuji dengan node) ---------- */
  function bitTeks(teks) {          // [[karakter, nomor Unicode, pola bit]]
    var hasil = [];
    for (var c of teks) {
      var kode = c.codePointAt(0);
      var lebar = kode < 256 ? 8 : kode < 65536 ? 16 : 24;
      hasil.push([c, kode, kode.toString(2).padStart(lebar, "0")]);
    }
    return hasil;
  }
  function ribuan(n) {              // 65536 -> "65 536" (seperti buku)
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function pola(n) { return 2n ** BigInt(n); }
  function tokenisasi(kalimat) {    // seperti Contoh 1.8: split(), sorted(set())
    var token = kalimat.trim().split(/\s+/).filter(Boolean);
    var kosakata = Array.from(new Set(token)).sort();
    var nomor = {};
    kosakata.forEach(function (k, i) { nomor[k] = i; });
    var id = token.map(function (t) { return nomor[t]; });
    var matriks = token.map(function (t) {
      return kosakata.map(function (k) { return k === t ? 1 : 0; });
    });
    return { token: token, kosakata: kosakata, id: id, matriks: matriks };
  }
  if (typeof module !== "undefined") {
    module.exports = { bitTeks: bitTeks, ribuan: ribuan, pola: pola, tokenisasi: tokenisasi };
    return;
  }

  /* ---------- bantuan DOM ---------- */
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) {
      if (k === "teks") d.textContent = atr[k]; else if (k === "html") d.innerHTML = atr[k]; else d.setAttribute(k, atr[k]);
    }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function gaya() {
    if (document.getElementById("gaya-b1")) return;
    var s = el("style", { id: "gaya-b1" });
    s.textContent =
      ".b1-input{width:100%;font:inherit;font-size:1rem;padding:8px 12px;border:1.5px solid var(--teal);border-radius:10px;background:#fff;color:var(--tinta)}" +
      ".b1-gulir{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
      ".b1-bit{display:inline-flex;gap:2px;vertical-align:middle}" +
      ".b1-bit span{display:inline-block;width:1.15em;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem;border-radius:3px;background:#F3ECE2;color:var(--abu)}" +
      ".b1-bit span.satu{background:var(--oranye);color:#fff;font-weight:700}" +
      ".b1-saklar{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;max-width:420px;margin:6px 0}" +
      ".b1-saklar button{width:100%;font:inherit;font-weight:800;font-size:1.2rem;padding:8px 0;border-radius:8px;cursor:pointer;border:1.5px solid var(--teal);background:#fff;color:var(--teal)}" +
      ".b1-saklar button[aria-pressed=true]{background:var(--oranye);border-color:#B85F00;color:#fff}" +
      ".b1-saklar small{display:block;text-align:center;font-size:.72rem;color:var(--abu)}" +
      ".b1-angka{font-size:1.15rem;font-weight:800;color:var(--teal);margin:6px 0}" +
      ".b1-besar{font-size:1.5rem;font-weight:800;color:var(--oranye);word-break:break-all;line-height:1.25}" +
      ".b1-chip{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}" +
      ".b1-chip button{font:inherit;font-size:.92rem;cursor:pointer;border:1.5px solid var(--garis);background:#FFFBF5;border-radius:99px;padding:4px 12px;color:var(--tinta)}" +
      ".b1-chip button small{color:var(--oranye);font-weight:800;margin-left:6px}" +
      ".b1-chip button.pilih,.b1-chip span.pilih{border-color:var(--oranye);background:#FFF1DE}" +
      ".b1-chip span{border:1.5px solid var(--garis);border-radius:8px;padding:3px 10px;background:#fff;font-size:.92rem}" +
      ".b1-chip span b{color:var(--oranye);margin-right:4px}" +
      ".b1-matriks td,.b1-matriks th{min-width:2em}" +
      ".b1-matriks td.satu{background:var(--oranye);color:#fff;font-weight:800}" +
      ".b1-matriks tr.pilih td{outline:2px solid var(--teal);outline-offset:-2px}" +
      ".b1-matriks th.kata{writing-mode:vertical-rl;transform:rotate(180deg);font-weight:600;white-space:nowrap;padding:6px 2px}" +
      ".b1-matriks td.kiri,.b1-matriks th.kiri{text-align:left;white-space:nowrap;color:var(--teal);font-weight:700}";
    document.head.appendChild(s);
  }
  function kotakBit(pola) {
    var w = el("span", { "class": "b1-bit", "aria-label": "bit " + pola });
    pola.split("").forEach(function (b) { w.appendChild(el("span", { "class": b === "1" ? "satu" : "", teks: b })); });
    return w;
  }

  /* ---------- Lab 1: teks menjadi bit ---------- */
  function labBit(akar) {
    // 1. teks -> nomor -> bit
    var input = el("input", { "class": "b1-input", id: "b1-teks", type: "text", value: "Diskrit", maxlength: "24",
      autocomplete: "off", spellcheck: "false" });
    var tabel = el("table", { "class": "lab-tabel" });
    tabel.innerHTML = "<thead><tr><th>Karakter</th><th>Nomor Unicode</th><th>Pola bit</th></tr></thead>";
    var tbody = el("tbody"); tabel.appendChild(tbody);
    var jumlah = el("p", { "class": "lab-status" });
    function gambarTeks() {
      tbody.innerHTML = "";
      var data = bitTeks(input.value);
      data.forEach(function (r) {
        var tr = el("tr");
        tr.appendChild(el("td", { teks: r[0] === " " ? "(spasi)" : r[0] }));
        tr.appendChild(el("td", { teks: String(r[1]) }));
        var td = el("td"); td.appendChild(kotakBit(r[2])); tr.appendChild(td);
        tbody.appendChild(tr);
      });
      var bit = data.reduce(function (a, r) { return a + r[2].length; }, 0);
      jumlah.textContent = data.length ? data.length + " karakter menjadi " + data.length + " bilangan, yaitu " + bit + " bit."
        : "Ketik sesuatu di kotak di atas.";
    }
    input.addEventListener("input", gambarTeks);

    // 2. klik bit sendiri
    var saklar = el("div", { "class": "b1-saklar", role: "group", "aria-label": "Delapan bit" });
    var bit = [0, 1, 0, 0, 0, 1, 0, 0];          // 01000100 = 68 = D (Contoh 1.6)
    var nilaiP = el("p", { "class": "b1-angka", "aria-live": "polite" });
    var rincian = el("p", { "class": "lab-keterangan" });
    var tombolBit = bit.map(function (_, i) {
      var b = el("button", { type: "button", "aria-label": "Bit bernilai " + (1 << (7 - i)) });
      b.addEventListener("click", function () { bit[i] = 1 - bit[i]; gambarBit(); });
      var sel = el("div", {}, [b, el("small", { teks: String(1 << (7 - i)) })]);
      saklar.appendChild(sel);
      return b;
    });
    function gambarBit() {
      var v = 0, bagian = [];
      bit.forEach(function (x, i) {
        tombolBit[i].textContent = x; tombolBit[i].setAttribute("aria-pressed", x ? "true" : "false");
        if (x) { v += 1 << (7 - i); bagian.push(1 << (7 - i)); }
      });
      var huruf = v >= 33 && v <= 126 ? " → karakter “" + String.fromCharCode(v) + "”" : v === 32 ? " → spasi" : "";
      nilaiP.textContent = bit.join("") + " = " + v + huruf;
      rincian.textContent = bagian.length ? "Nilainya: " + bagian.join(" + ") + " = " + v + ". Setiap bit bernilai dua kali bit di sebelah kanannya."
        : "Semua bit 0, jadi nilainya 0.";
    }

    // 3. banyak pola n bit
    var n = 8;
    var slider = el("input", { type: "range", min: 1, max: 64, step: 1, value: n, id: "b1-n" });
    var out = el("output", { "for": "b1-n" });
    var lab = el("label", { "for": "b1-n", teks: "n" });
    var besar = el("p", { "class": "b1-besar", "aria-live": "polite" });
    var ket = el("p", { "class": "lab-keterangan" });
    slider.addEventListener("input", function () { n = parseInt(slider.value, 10); gambarPola(); });
    function gambarPola() {
      out.textContent = n;
      var p = pola(n);
      besar.textContent = ribuan(p) + " pola";
      ket.textContent = n + " bit → 2" + sup(n) + " pola, nilainya 0 sampai " + ribuan(p - 1n) +
        ". Tambah satu bit, banyak polanya dikali 2 (bukan ditambah 2): " + n + " bit ke " + (n + 1) + " bit memberi " + ribuan(pola(n + 1)) + " pola.";
    }
    function sup(k) {
      var s = "⁰¹²³⁴⁵⁶⁷⁸⁹";
      return String(k).split("").map(function (d) { return s[+d]; }).join("");
    }

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Ketik kata atau kalimat. Setiap karakter disimpan sebagai nomor, lalu sebagai deretan bit (Contoh 1.6):" }));
    akar.appendChild(el("label", { "for": "b1-teks", "class": "tersembunyi", teks: "Teks" }));
    akar.appendChild(input);
    akar.appendChild(el("div", { "class": "b1-gulir" }, [tabel]));
    akar.appendChild(jumlah);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Klik bit untuk mengubahnya dari 0 ke 1 atau sebaliknya:" }));
    akar.appendChild(saklar);
    akar.appendChild(nilaiP);
    akar.appendChild(rincian);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "3. Geser banyak bit n. Berapa pola yang dapat dibentuk (Subbab 1.2)?" }));
    akar.appendChild(el("div", { "class": "lab-slider" }, [lab, slider, out]));
    akar.appendChild(besar);
    akar.appendChild(ket);
    gambarTeks(); gambarBit(); gambarPola();
  }

  /* ---------- Lab 2: kalimat menjadi angka ---------- */
  var MAKS = 14;
  function labToken(akar) {
    var CONTOH = "data membentuk model dan model membaca data";   // Contoh 1.8
    var input = el("input", { "class": "b1-input", id: "b1-kalimat", type: "text", value: CONTOH, maxlength: "160",
      autocomplete: "off", spellcheck: "false" });
    var kembali = el("button", { type: "button", "class": "tautan", teks: "Kembali ke kalimat Contoh 1.8" });
    kembali.addEventListener("click", function () { input.value = CONTOH; pilih = -1; gambar(); });
    var langkah = [1, 2, 3, 4].map(function () { return el("div"); });
    var pilih = -1;
    input.addEventListener("input", function () { pilih = -1; gambar(); });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "Ketik sebuah kalimat (pisahkan kata dengan spasi):" }));
    akar.appendChild(el("label", { "for": "b1-kalimat", "class": "tersembunyi", teks: "Kalimat" }));
    akar.appendChild(input);
    akar.appendChild(el("p", { "class": "lab-keterangan" }, [kembali]));
    var judul = ["1. Tokenisasi: kalimat dipotong menjadi token (klik sebuah token)",
      "2. Kosakata: himpunan kata yang berbeda, diurutkan menurut abjad (Bab 3)",
      "3. Nomor token: aturan kata → nomor adalah sebuah fungsi (Bab 5)",
      "4. Matriks one-hot: satu baris per token, satu kolom per kata kosakata (Bab 4)"];
    langkah.forEach(function (d, i) {
      akar.appendChild(el("p", { "class": "lab-langkah", teks: judul[i] }));
      akar.appendChild(d);
    });

    function gambar() {
      var h = tokenisasi(input.value);
      langkah.forEach(function (d) { d.innerHTML = ""; });
      if (!h.token.length) {
        langkah[0].appendChild(el("p", { "class": "kosong", teks: "Belum ada kata." }));
        return;
      }
      var kataPilih = pilih >= 0 ? h.token[pilih] : null;

      var chip = el("div", { "class": "b1-chip" });
      h.token.forEach(function (t, i) {
        var b = el("button", { type: "button", "class": i === pilih ? "pilih" : "", "aria-pressed": i === pilih ? "true" : "false" });
        b.textContent = t;
        b.addEventListener("click", function () { pilih = pilih === i ? -1 : i; gambar(); });
        chip.appendChild(b);
      });
      langkah[0].appendChild(chip);
      langkah[0].appendChild(el("p", { "class": "lab-status", teks: h.token.length + " token." }));

      var kos = el("div", { "class": "b1-chip" });
      h.kosakata.forEach(function (k, i) {
        var s = el("span", { "class": k === kataPilih ? "pilih" : "" });
        s.appendChild(el("b", { teks: String(i) })); s.appendChild(document.createTextNode(k));
        kos.appendChild(s);
      });
      langkah[1].appendChild(kos);
      langkah[1].appendChild(el("p", { "class": "lab-status", teks: h.kosakata.length + " kata berbeda" +
        (h.kosakata.length < h.token.length ? "; kata yang muncul lebih dari sekali hanya dicatat sekali." : ".") }));

      langkah[2].appendChild(el("p", { "class": "b1-angka", teks: "[" + h.id.join(", ") + "]" }));

      var r = h.token.length, k = h.kosakata.length;
      langkah[3].appendChild(el("p", { "class": "lab-status", teks: "Ukuran matriks: " + r + " × " + k +
        " (" + r + " baris, " + k + " kolom). Setiap baris berisi tepat satu angka 1." }));
      var tabel = el("table", { "class": "lab-tabel b1-matriks" });
      var kepala = "<thead><tr><th class=\"kiri\">token</th>" + h.kosakata.slice(0, MAKS).map(function (w) {
        return "<th class=\"kata\">" + esc(w) + "</th>"; }).join("") + (k > MAKS ? "<th>…</th>" : "") + "</tr></thead>";
      tabel.innerHTML = kepala;
      var tb = el("tbody");
      h.matriks.slice(0, MAKS).forEach(function (baris, i) {
        var tr = el("tr", { "class": i === pilih ? "pilih" : "" });
        tr.innerHTML = "<td class=\"kiri\">" + esc(h.token[i]) + "</td>" + baris.slice(0, MAKS).map(function (v) {
          return "<td class=\"" + (v ? "satu" : "") + "\">" + v + "</td>"; }).join("") + (k > MAKS ? "<td>…</td>" : "");
        tb.appendChild(tr);
      });
      tabel.appendChild(tb);
      langkah[3].appendChild(el("div", { "class": "b1-gulir" }, [tabel]));
      if (r > MAKS || k > MAKS) langkah[3].appendChild(el("p", { "class": "lab-keterangan",
        teks: "Matriks hanya ditampilkan " + MAKS + " baris dan " + MAKS + " kolom pertama." }));
      langkah[3].appendChild(el("p", { "class": "lab-keterangan", teks: "Dari " + (r * k) + " angka di matriks, hanya " + r +
        " yang bernilai 1. Model bahasa sungguhan memakai kosakata puluhan ribu token, tetapi langkahnya sama." }));
    }
    gambar();
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  function mulai() {
    gaya();
    document.querySelectorAll('[data-lab="b1-bit"]').forEach(function (a) { a.innerHTML = ""; labBit(a); });
    document.querySelectorAll('[data-lab="b1-token"]').forEach(function (a) { a.innerHTML = ""; labToken(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
