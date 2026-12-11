/* Halaman glosarium: cari istilah dan saring per bab.
   Markup dibuat oleh scripts/buat_pendamping.py; tanpa JavaScript semua
   istilah tetap tampil. Alamat glosarium/?bab=N langsung menyaring Bab N. */
(function () {
  "use strict";

  function polos(s) {               // huruf kecil tanpa tanda diakritik
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function mulai() {
    var alat = document.querySelector(".glosarium-alat");
    if (!alat) return;
    var kotak = alat.querySelector("input");
    var tombol = [].slice.call(alat.querySelectorAll(".lab-pilih button"));
    var istilah = [].slice.call(document.querySelectorAll(".istilah"));
    var huruf = [].slice.call(document.querySelectorAll(".huruf"));
    var info = document.querySelector(".glosarium-info");
    var kosong = document.querySelector(".glosarium-kosong");
    var bab = "";

    istilah.forEach(function (el) { el._cari = polos(el.textContent); });

    function saring() {
      var kata = polos(kotak.value.trim());
      var n = 0;
      istilah.forEach(function (el) {
        var tampil = (!bab || el.getAttribute("data-bab") === bab) && (!kata || el._cari.indexOf(kata) >= 0);
        el.hidden = !tampil;
        if (tampil) n++;
      });
      huruf.forEach(function (h) { h.hidden = !h.querySelector(".istilah:not([hidden])"); });
      tombol.forEach(function (t) { t.setAttribute("aria-pressed", t.getAttribute("data-bab") === bab); });
      info.textContent = n + " istilah" + (bab ? " dari Bab " + bab : "") + (kata ? " cocok dengan “" + kotak.value.trim() + "”" : "");
      kosong.hidden = n > 0;
    }
    function pilihBab(b, tulisAlamat) {
      bab = b;
      if (tulisAlamat) history.replaceState(null, "", b ? "?bab=" + b : location.pathname);
      saring();
    }
    tombol.forEach(function (t) {
      t.addEventListener("click", function () { pilihBab(t.getAttribute("data-bab"), true); });
    });
    kotak.addEventListener("input", saring);
    alat.hidden = false;
    var dari = new URLSearchParams(location.search).get("bab");
    pilihBab(tombol.some(function (t) { return t.getAttribute("data-bab") === dari; }) ? dari : "", false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
