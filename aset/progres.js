/* Progres belajar situs pendamping. Disimpan di localStorage browser
   (tanpa login, tanpa server). Dipakai di tiga jenis halaman:
   - halaman utama: lencana "x/y" di daftar bab (.progres-bab)
   - halaman bab: checklist (details.progres)
   - halaman coba/: mencatat otomatis lab, Uji AI, dan kuis
   Event dari interaktif.js: "matdis:ujiai" {kode, total}, "matdis:kuis" {benar, total}. */
(function () {
  "use strict";
  var KUNCI = "matdis-progres-v1";

  function muat() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; }
  }
  function simpan(semua) {
    try { localStorage.setItem(KUNCI, JSON.stringify(semua)); } catch (e) { /* mode privat */ }
  }
  function ubah(bab, fungsi) {
    var semua = muat();
    var p = semua[bab] || {};
    fungsi(p);
    semua[bab] = p;
    simpan(semua);
    return p;
  }
  function selesai(p, langkah) {
    return langkah.filter(function (l) { return p[l]; }).length;
  }

  /* Halaman utama: lencana per bab */
  function lencana() {
    var semua = muat();
    document.querySelectorAll(".progres-bab").forEach(function (el) {
      var langkah = el.getAttribute("data-langkah").split(" ");
      var n = selesai(semua[el.getAttribute("data-bab")] || {}, langkah);
      el.hidden = n === 0;
      el.classList.toggle("tuntas", n === langkah.length);
      el.textContent = n === langkah.length ? "Selesai" : n + "/" + langkah.length;
      el.title = "Progres belajar: " + n + " dari " + langkah.length + " langkah";
    });
    var hapus = document.querySelector(".progres-hapus-semua");
    if (hapus) {
      hapus.parentNode.hidden = !Object.keys(semua).length;
      hapus.onclick = function () {
        if (!confirm("Hapus progres belajar semua bab di browser ini?")) return;
        try { localStorage.removeItem(KUNCI); } catch (e) { /* abaikan */ }
        lencana();
      };
    }
  }

  /* Halaman bab: checklist */
  function checklist(kotak) {
    var bab = kotak.getAttribute("data-bab");
    var kotakCentang = [].slice.call(kotak.querySelectorAll("input[data-langkah]"));
    var langkah = kotakCentang.map(function (c) { return c.getAttribute("data-langkah"); });

    function tampilkan() {
      var p = muat()[bab] || {};
      kotakCentang.forEach(function (c) { c.checked = !!p[c.getAttribute("data-langkah")]; });
      var n = selesai(p, langkah);
      kotak.querySelector(".progres-angka").textContent =
        n === langkah.length ? "Semua langkah selesai" : n + " dari " + langkah.length + " langkah";
      kotak.querySelector(".progres-batang span").style.width = (100 * n / langkah.length) + "%";
      kotak.classList.toggle("tuntas", n === langkah.length);
      var u = kotak.querySelector('[data-info="ujiai"]');
      if (u) u.textContent = p.ujiai_tuntas && p.ujiai_tuntas.length && !p.ujiai
        ? "(" + p.ujiai_tuntas.length + " dari " + u.getAttribute("data-total") + ")" : "";
      var k = kotak.querySelector('[data-info="kuis"]');
      if (k) k.textContent = p.kuis_terbaik != null
        ? "(skor terbaik " + p.kuis_terbaik + " dari " + p.kuis_total + ")" : "";
    }
    kotakCentang.forEach(function (c) {
      c.addEventListener("change", function () {
        var l = c.getAttribute("data-langkah");
        ubah(bab, function (p) {
          p[l] = c.checked;
          if (!c.checked && l === "ujiai") delete p.ujiai_tuntas;
          if (!c.checked && l === "kuis") { delete p.kuis_terbaik; delete p.kuis_total; }
        });
        tampilkan();
      });
    });
    kotak.querySelector(".progres-hapus").addEventListener("click", function () {
      if (!confirm("Hapus progres Bab " + bab + " di browser ini?")) return;
      var semua = muat();
      delete semua[bab];
      simpan(semua);
      tampilkan();
    });
    kotak.hidden = false;
    tampilkan();
    // kembali dari halaman coba/ lewat tombol Back: perbarui tanpa memuat ulang
    window.addEventListener("pageshow", tampilkan);
  }

  /* Halaman coba/: catat otomatis */
  function pencatat(bab) {
    document.querySelectorAll("[data-lab]").forEach(function (lab) {
      function catat() {
        ubah(bab, function (p) { p.lab = true; });
        lab.removeEventListener("input", catat);
        lab.removeEventListener("click", catat);
      }
      lab.addEventListener("input", catat);
      lab.addEventListener("click", catat);
    });
    document.addEventListener("matdis:ujiai", function (ev) {
      ubah(bab, function (p) {
        var t = p.ujiai_tuntas || [];
        if (t.indexOf(ev.detail.kode) < 0) t.push(ev.detail.kode);
        p.ujiai_tuntas = t;
        if (t.length >= ev.detail.total) p.ujiai = true;
      });
    });
    document.addEventListener("matdis:kuis", function (ev) {
      ubah(bab, function (p) {
        p.kuis = true;
        p.kuis_total = ev.detail.total;
        if (p.kuis_terbaik == null || ev.detail.benar > p.kuis_terbaik) p.kuis_terbaik = ev.detail.benar;
      });
    });
  }

  function mulai() {
    lencana();
    window.addEventListener("pageshow", lencana);
    document.querySelectorAll("details.progres").forEach(checklist);
    var bab = document.body.getAttribute("data-bab");
    if (bab && document.body.classList.contains("halaman-coba")) pencatat(bab);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
