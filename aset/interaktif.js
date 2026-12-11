/* Kuis dan Uji AI interaktif di halaman bab situs pendamping.
   Markup dibuat oleh scripts/buat_pendamping.py; skrip ini hanya mengacak
   pilihan dan menanggapi klik. Tanpa JavaScript, semua isi tetap terbaca. */
(function () {
  "use strict";

  function acak(wadah) {          // acak urutan .pilihan di dalam wadah
    var anak = [].slice.call(wadah.querySelectorAll(":scope > .pilihan"));
    for (var i = anak.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = anak[i]; anak[i] = anak[j]; anak[j] = t;
    }
    anak.forEach(function (a) { wadah.appendChild(a); });
  }

  function siapkan(soal) {        // kembalikan soal ke keadaan awal
    soal.classList.remove("terjawab", "tuntas");
    soal.querySelectorAll(".pilihan").forEach(function (p) {
      p.classList.remove("benar", "salah", "tunjuk");
      p.querySelector("button").disabled = false;
      p.querySelector(".umpan").hidden = true;
    });
    acak(soal.querySelector(".daftar-pilihan"));
  }

  /* Kuis: satu kali jawab per soal, skor di akhir */
  function kuis(akar) {
    var semua = [].slice.call(akar.querySelectorAll(".soal"));
    var skor = akar.querySelector(".skor");
    var ulang = akar.querySelector(".ulangi");

    function perbarui() {
      var dijawab = akar.querySelectorAll(".soal.terjawab").length;
      var benar = akar.querySelectorAll(".pilihan.benar").length;
      if (dijawab < semua.length) {
        skor.textContent = "Terjawab " + dijawab + " dari " + semua.length + " soal · benar " + benar;
        ulang.hidden = true;
      } else {
        skor.textContent = "Selesai! Benar " + benar + " dari " + semua.length + " soal." +
          (benar === semua.length ? " Sempurna." : " Baca umpan balik pada soal yang keliru, lalu coba lagi.");
        ulang.hidden = false;
      }
    }
    semua.forEach(function (soal) {
      soal.querySelectorAll(".pilihan").forEach(function (p) {
        p.querySelector("button").addEventListener("click", function () {
          if (soal.classList.contains("terjawab")) return;
          soal.classList.add("terjawab");
          var tepat = p.hasAttribute("data-benar");
          p.classList.add(tepat ? "benar" : "salah");
          p.querySelector(".umpan").hidden = false;
          if (!tepat) soal.querySelector(".pilihan[data-benar]").classList.add("tunjuk");
          soal.querySelectorAll(".pilihan button").forEach(function (b) { b.disabled = true; });
          perbarui();
        });
      });
      siapkan(soal);
    });
    ulang.addEventListener("click", function () {
      semua.forEach(siapkan);
      perbarui();
      akar.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    perbarui();
  }

  /* Uji AI: boleh mencoba lagi sampai tepat; pembahasan terbuka sesudahnya */
  function ujiAI(soal) {
    var bahas = soal.querySelector(".pembahasan");
    var tombol = soal.querySelector(".buka-bahas");
    function buka() {
      bahas.hidden = false;
      tombol.hidden = true;
    }
    soal.querySelectorAll(".pilihan").forEach(function (p) {
      p.querySelector("button").addEventListener("click", function () {
        if (soal.classList.contains("tuntas")) return;
        soal.querySelectorAll(".umpan").forEach(function (u) { u.hidden = true; });
        p.querySelector(".umpan").hidden = false;
        if (p.hasAttribute("data-benar")) {
          p.classList.add("benar");
          soal.classList.add("tuntas");
          soal.querySelectorAll(".pilihan button").forEach(function (b) { b.disabled = true; });
          buka();
        } else {
          p.classList.add("salah");
          p.querySelector("button").disabled = true;
        }
      });
    });
    tombol.addEventListener("click", buka);
    bahas.hidden = true;            // tanpa JS pembahasan tetap tampil
    tombol.hidden = false;
    siapkan(soal);
  }

  function mulai() {
    document.documentElement.classList.add("ada-js");
    document.querySelectorAll(".kuis").forEach(kuis);
    document.querySelectorAll(".ujiai").forEach(ujiAI);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
