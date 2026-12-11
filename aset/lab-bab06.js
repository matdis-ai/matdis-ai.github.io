/* Lab Bab 6: penyaring spam Bayes (Subbab 6.6.2, Contoh 6.26) dan memilih
   kata berikutnya dengan peluang (Subbab 6.6.3, Contoh 6.27).
   Nilai awal hanya dari contoh buku; angka WS-06 B2/B3 dan Latihan 6.6.5
   tidak dimuat sebagai contoh. Ledakan kombinatorial sengaja tidak dibuat
   (WS-06 A3, Latihan 6.6.5 no. 1). */
(function () {
  "use strict";

  function angka(n, des) {
    var s = n.toFixed(des).replace(".", ",");
    return s.replace("-", "−");
  }
  function pendek(n) {                // 0,5 bukan 0,50 (seperti buku)
    return angka(n, 4).replace(/0+$/, "").replace(/,$/, "");
  }
  function ribuan(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) {
      if (k === "teks") d.textContent = atr[k]; else if (k === "html") d.innerHTML = atr[k]; else d.setAttribute(k, atr[k]);
    }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function gaya() {
    if (document.getElementById("gaya-lab-b6")) return;
    var st = el("style", { id: "gaya-lab-b6" });
    st.textContent =
      ".b6-pengatur{display:grid;gap:4px;max-width:560px}" +
      ".b6-slider label{display:block;font-weight:700;color:var(--teal);font-size:.9rem}" +
      ".lab-slider.b6-geser{grid-template-columns:1fr 3.4em;margin:0 0 4px}" +
      ".b6-kisi{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;max-width:300px;margin:0 auto}" +
      ".b6-kisi span{aspect-ratio:1;border-radius:3px;transition:opacity .2s}" +
      ".b6-sh{background:var(--oranye)}.b6-sn{background:#FBD3A6}" +
      ".b6-ah{background:var(--teal)}.b6-an{background:#D9E6E4}" +
      ".b6-saring .b6-sn,.b6-saring .b6-an{opacity:.15}" +
      ".b6-legenda{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:4px;font-size:.85rem}" +
      ".b6-legenda li{display:flex;gap:8px;align-items:center}" +
      ".b6-legenda i{display:inline-block;width:14px;height:14px;border-radius:3px;flex:none}" +
      ".b6-legenda b{margin-left:auto;font-variant-numeric:tabular-nums}" +
      ".b6-hitung{background:#FFFBF5;border:1px solid var(--garis);border-radius:10px;padding:8px 12px;margin:10px 0;" +
      "font-variant-numeric:tabular-nums;line-height:1.7}" +
      ".b6-hitung p{margin:0}" +
      ".b6-besar{font-size:1.25rem;font-weight:800;color:var(--teal)}" +
      ".b6-batang{display:grid;grid-template-columns:5.2em 1fr 5.5em;gap:6px 10px;align-items:center;margin:12px 0}" +
      ".b6-batang .lajur{position:relative;height:22px;background:#F3ECE1;border-radius:6px;overflow:hidden}" +
      ".b6-batang .isi-b{position:absolute;left:0;top:0;bottom:0;background:var(--oranye);border-radius:6px;transition:width .3s}" +
      ".b6-batang .tanda{position:absolute;top:-3px;bottom:-3px;width:3px;background:var(--teal)}" +
      ".b6-batang .kata{font-weight:700;color:var(--teal)}" +
      ".b6-batang .angka{font-variant-numeric:tabular-nums;font-size:.9rem;text-align:right}" +
      ".b6-kalimat{list-style:none;padding:0;margin:10px 0;display:grid;gap:6px}" +
      ".b6-kalimat li{background:#FFFBF5;border:1px solid var(--garis);border-radius:8px;padding:6px 12px}" +
      ".b6-kalimat li strong{color:var(--oranye)}" +
      "@media (prefers-reduced-motion:reduce){.b6-kisi span,.b6-batang .isi-b{transition:none}}";
    document.head.appendChild(st);
  }

  /* ---------------- Lab 1: penyaring spam Bayes ---------------- */
  var CONTOH = { s: 25, hs: 50, ha: 10 };     // Contoh 6.26, dalam persen

  function labBayes(akar) {
    var s = { s: CONTOH.s, hs: CONTOH.hs, ha: CONTOH.ha, saring: false };

    function slider(nama, label) {
      var inp = el("input", { type: "range", min: 0, max: 100, step: 1, value: s[nama], id: "b6-" + nama });
      var out = el("output", { "for": "b6-" + nama });
      inp.addEventListener("input", function () { s[nama] = parseInt(inp.value, 10); gambar(); });
      var lab = el("label", { "for": "b6-" + nama, html: label });
      var baris = el("div", { "class": "b6-slider" }, [lab, el("div", { "class": "lab-slider b6-geser" }, [inp, out])]);
      return { baris: baris, inp: inp, out: out };
    }
    var sl = {
      s: slider("s", "P(S): email adalah spam"),
      hs: slider("hs", "P(H | S): spam berisi “hadiah”"),
      ha: slider("ha", "P(H | S<sup>c</sup>): bukan spam berisi “hadiah”")
    };
    var kisi = el("div", { "class": "b6-kisi", role: "img" });
    var kotak = [];
    for (var i = 0; i < 100; i++) { var k = el("span"); kotak.push(k); kisi.appendChild(k); }
    var legenda = el("ul", { "class": "b6-legenda" });
    var hitung = el("div", { "class": "b6-hitung", "aria-live": "polite" });
    var saring = el("button", { type: "button", "aria-pressed": "false", teks: "Tampilkan hanya email berisi “hadiah”" });
    saring.addEventListener("click", function () { s.saring = !s.saring; gambar(); });
    var kembali = el("button", { type: "button", "class": "tombol kedua", teks: "Kembali ke Contoh 6.26" });
    kembali.addEventListener("click", function () { s.s = CONTOH.s; s.hs = CONTOH.hs; s.ha = CONTOH.ha; gambar(); });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Atur data lama penyaring spam (awalnya sama dengan Contoh 6.26):" }));
    akar.appendChild(el("div", { "class": "b6-pengatur" }, [sl.s.baris, sl.hs.baris, sl.ha.baris]));
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Bayangkan 10 000 email. Satu kotak = 100 email:" }));
    akar.appendChild(el("div", { "class": "lab-pilih" }, [saring]));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [kisi]),
      el("div", { "class": "lab-kanan" }, [legenda, hitung])
    ]));
    akar.appendChild(el("div", {}, [kembali]));

    function gambar() {
      ["s", "hs", "ha"].forEach(function (k) { sl[k].inp.value = s[k]; sl[k].out.textContent = s[k] + "%"; });
      saring.setAttribute("aria-pressed", s.saring ? "true" : "false");
      kisi.classList.toggle("b6-saring", s.saring);

      // Banyak email dari 10 000; selalu bilangan bulat karena persen bulat
      var n = { sh: s.s * s.hs, sn: s.s * (100 - s.hs), ah: (100 - s.s) * s.ha, an: (100 - s.s) * (100 - s.ha) };
      // Kotak per kategori (sisa terbesar), urutan: spam+H, spam, bukan+H, bukan
      var urut = ["sh", "sn", "ah", "an"], jatah = {}, sisa = [], total = 0;
      urut.forEach(function (k) { jatah[k] = Math.floor(n[k] / 100); total += jatah[k]; sisa.push([n[k] % 100, k]); });
      sisa.sort(function (a, b) { return b[0] - a[0]; });
      for (var j = 0; total < 100; j++, total++) jatah[sisa[j][1]]++;
      var idx = 0;
      urut.forEach(function (k) { for (var t = 0; t < jatah[k]; t++) kotak[idx++].className = "b6-" + k; });
      kisi.setAttribute("aria-label", "Dari 10 000 email: " + n.sh + " spam berisi hadiah, " + n.sn +
        " spam tanpa hadiah, " + n.ah + " bukan spam berisi hadiah, " + n.an + " bukan spam tanpa hadiah");

      var nama = { sh: "spam, berisi “hadiah”", sn: "spam, tanpa “hadiah”",
        ah: "bukan spam, berisi “hadiah”", an: "bukan spam, tanpa “hadiah”" };
      legenda.innerHTML = "";
      urut.forEach(function (k) {
        legenda.appendChild(el("li", {}, [el("i", { "class": "b6-" + k }), el("span", { teks: nama[k] }),
          el("b", { teks: ribuan(n[k]) })]));
      });

      var pS = s.s / 100, pHS = s.hs / 100, pHA = s.ha / 100;
      var pH = pHS * pS + pHA * (1 - pS);
      var nh = n.sh + n.ah;
      if (nh === 0) {
        hitung.innerHTML = "<p>Tidak ada email yang berisi “hadiah”, jadi P(S | H) tidak dapat dihitung " +
          "(teorema Bayes mensyaratkan P(H) ≠ 0).</p>";
        return;
      }
      hitung.innerHTML =
        "<p>Email berisi “hadiah”: " + ribuan(n.sh) + " + " + ribuan(n.ah) + " = <strong>" + ribuan(nh) + "</strong>; " +
        "yang spam <strong>" + ribuan(n.sh) + "</strong>.</p>" +
        "<p>P(H) = " + pendek(pHS) + " × " + pendek(pS) + " + " + pendek(pHA) + " × " + pendek(1 - pS) +
        " = " + pendek(pH) + "</p>" +
        "<p>P(S | H) = " + pendek(pHS * pS) + " / " + pendek(pH) + " = " + ribuan(n.sh) + " / " + ribuan(nh) + "</p>" +
        '<p class="b6-besar">P(S | H) = ' + angka(n.sh / nh, 3) + " (" + angka(100 * n.sh / nh, 1) + "%)</p>" +
        "<p>Sebelum membaca email: " + s.s + "%. Setelah kata “hadiah” ditemukan: " +
        angka(100 * n.sh / nh, 1) + "%.</p>";
    }
    gambar();
  }

  /* ---------------- Lab 2: kata berikutnya ---------------- */
  var KATA = ["cerah", "mendung", "hujan"], PELUANG = [0.6, 0.3, 0.1];   // Contoh 6.27

  function pilihKata(r) {               // r di [0, 1)
    var c = 0;
    for (var i = 0; i < PELUANG.length; i++) { c += PELUANG[i]; if (r < c) return i; }
    return PELUANG.length - 1;
  }

  function labToken(akar) {
    var hitungan = [0, 0, 0], total = 0;
    var kalimat = el("ol", { "class": "b6-kalimat", "aria-live": "polite" });
    var satu = el("button", { type: "button", "class": "tombol", teks: "Pilih 1 kata" });
    var banyak = el("button", { type: "button", "class": "tombol kedua", teks: "Pilih 10 000 kali" });
    var ulang = el("button", { type: "button", "class": "tombol kedua", teks: "Ulangi" });
    var batang = el("div", { "class": "b6-batang" });
    var baris = KATA.map(function (k, i) {
      var isi = el("span", { "class": "isi-b" });
      var tanda = el("span", { "class": "tanda", style: "left:calc(" + PELUANG[i] * 100 + "% - 1.5px)" });
      var angkaEl = el("span", { "class": "angka" });
      batang.appendChild(el("span", { "class": "kata", teks: k }));
      batang.appendChild(el("span", { "class": "lajur", role: "img", "aria-label": "frekuensi relatif " + k }, [isi, tanda]));
      batang.appendChild(angkaEl);
      return { isi: isi, angka: angkaEl };
    });
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });

    akar.appendChild(el("p", { "class": "lab-langkah",
      html: "Setelah “Hari ini cuaca”, model memberi peluang cerah 0,6; mendung 0,3; hujan 0,1 (Contoh 6.27). Biarkan model memilih:" }));
    akar.appendChild(el("div", {}, [satu, banyak, ulang]));
    akar.appendChild(kalimat);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "Frekuensi relatif semua pilihan (garis teal = peluang):" }));
    akar.appendChild(batang);
    akar.appendChild(status);

    function catat(i) { hitungan[i]++; total++; }
    function tampil() {
      baris.forEach(function (b, i) {
        var f = total ? hitungan[i] / total : 0;
        b.isi.style.width = (100 * f) + "%";
        b.angka.textContent = total ? angka(f, 3) : "–";
      });
      status.textContent = total === 0 ? "Belum ada pilihan."
        : "Sudah " + ribuan(total) + " kali memilih." +
          (total >= 1000 ? " Frekuensi relatifnya mendekati 0,6; 0,3; dan 0,1." : " Semakin banyak pilihan, semakin dekat ke peluangnya.");
    }
    satu.addEventListener("click", function () {
      var i = pilihKata(Math.random());
      catat(i);
      var li = el("li", { html: "Hari ini cuaca <strong>" + KATA[i] + "</strong>" });
      kalimat.insertBefore(li, kalimat.firstChild);
      while (kalimat.children.length > 5) kalimat.removeChild(kalimat.lastChild);
      tampil();
    });
    banyak.addEventListener("click", function () {
      for (var j = 0; j < 10000; j++) catat(pilihKata(Math.random()));
      tampil();
    });
    ulang.addEventListener("click", function () { hitungan = [0, 0, 0]; total = 0; kalimat.innerHTML = ""; tampil(); });
    tampil();
  }

  if (typeof module !== "undefined") module.exports = { pilihKata: pilihKata, pendek: pendek };   // untuk uji node
  if (typeof document === "undefined") return;
  function mulai() {
    gaya();
    document.querySelectorAll('[data-lab="b6-bayes"]').forEach(function (a) { a.innerHTML = ""; labBayes(a); });
    document.querySelectorAll('[data-lab="b6-token"]').forEach(function (a) { a.innerHTML = ""; labToken(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
