/* Penampil slide di browser (halaman slide/pNN/).
   Markup dibuat oleh scripts/buat_pendamping.py: daftar gambar mini
   (.slide-daftar a -> gambar slide besar). Tanpa JavaScript, gambar mini tetap
   bisa diklik untuk membuka gambar slide. Alamat #5 langsung membuka slide 5.
   Kendali: tombol, klik sisi kiri/kanan slide, panah kiri/kanan, geser (HP),
   F = layar penuh, Esc = keluar. */
(function () {
  "use strict";

  function mulai() {
    var p = document.querySelector(".penampil");
    if (!p) return;
    var mini = [].slice.call(document.querySelectorAll(".slide-daftar a"));
    var img = p.querySelector(".slide-besar");
    var nomor = p.querySelector(".slide-nomor");
    var mundur = p.querySelector(".slide-mundur");
    var maju = p.querySelector(".slide-maju");
    var penuh = p.querySelector(".slide-penuh");
    var panggung = p.querySelector(".panggung");
    var i = 0;
    var muat = {};

    function pramuat(k) {
      if (k < 0 || k >= mini.length || muat[k]) return;
      muat[k] = new Image();
      muat[k].src = mini[k].href;
    }
    function tampil(n, tulisAlamat) {
      i = Math.max(0, Math.min(mini.length - 1, n));
      img.src = mini[i].href;
      img.alt = mini[i].querySelector("img").alt;
      nomor.textContent = (i + 1) + " / " + mini.length;
      mini.forEach(function (a, k) {
        a.classList.toggle("kini", k === i);
        if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      mundur.disabled = i === 0;
      maju.disabled = i === mini.length - 1;
      pramuat(i + 1); pramuat(i - 1);
      if (tulisAlamat) history.replaceState(null, "", "#" + (i + 1));
    }
    function geser(d) { tampil(i + d, true); }

    function aturPenuh(nyala) {
      p.classList.toggle("penuh", nyala);
      document.documentElement.classList.toggle("slide-penuh-aktif", nyala);
      penuh.textContent = nyala ? "Keluar layar penuh" : "Layar penuh";
    }
    penuh.addEventListener("click", function () {
      var nyala = !p.classList.contains("penuh");
      aturPenuh(nyala);
      // Layar penuh sungguhan jika browser mendukung; jika tidak (iPhone), cukup kelas CSS
      if (nyala && p.requestFullscreen) p.requestFullscreen().catch(function () {});
      else if (!nyala && document.fullscreenElement) document.exitFullscreen();
    });
    document.addEventListener("fullscreenchange", function () {
      if (!document.fullscreenElement && p.classList.contains("penuh")) aturPenuh(false);
    });

    mundur.addEventListener("click", function () { geser(-1); });
    maju.addEventListener("click", function () { geser(1); });
    panggung.addEventListener("click", function (ev) {   // klik sisi kiri = mundur, kanan = maju
      var r = panggung.getBoundingClientRect();
      geser(ev.clientX - r.left < r.width / 3 ? -1 : 1);
    });
    mini.forEach(function (a, k) {
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        tampil(k, true);
        p.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      var k = ev.key;
      if (k === "ArrowRight" || k === "PageDown" || (k === " " && p.classList.contains("penuh"))) geser(1);
      else if (k === "ArrowLeft" || k === "PageUp") geser(-1);
      else if (k === "Home") tampil(0, true);
      else if (k === "End") tampil(mini.length - 1, true);
      else if (k === "f" || k === "F") penuh.click();
      else if (k === "Escape" && p.classList.contains("penuh")) aturPenuh(false);
      else return;
      ev.preventDefault();
    });
    var x0 = null, y0 = null;
    panggung.addEventListener("touchstart", function (ev) {
      x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY;
    }, { passive: true });
    panggung.addEventListener("touchend", function (ev) {
      if (x0 === null) return;
      var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { geser(dx < 0 ? 1 : -1); ev.preventDefault(); }
    });

    p.hidden = false;
    var awal = parseInt(location.hash.slice(1), 10);
    tampil(awal >= 1 ? awal - 1 : 0, false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
