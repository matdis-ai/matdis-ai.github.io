/* Lab Bab 3 (Subbab 3.5 Jembatan ke AI): kosakata dan [UNK], kemiripan Jaccard.
   Data awal dari Contoh 3.14 dan 3.15. Soal worksheet WS-03 dan Latihan 3.5.4
   sengaja tidak dimuat sebagai contoh siap pakai. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) {
      if (k === "teks") d.textContent = atr[k]; else d.setAttribute(k, atr[k]);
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
    if (document.getElementById("b3-gaya")) return;
    var s = el("style", { id: "b3-gaya" });
    s.textContent =
      ".b3-input{display:block;width:100%;font:inherit;font-size:.95rem;color:var(--tinta);background:#FFFBF5;" +
      "border:1.5px solid var(--garis);border-radius:10px;padding:8px 10px;margin:4px 0 10px;resize:vertical}" +
      ".b3-input:focus{outline:2px solid var(--oranye);outline-offset:1px;border-color:var(--oranye)}" +
      ".b3-label{font-weight:700;color:var(--teal);font-size:.9rem}" +
      ".b3-bantu{font-size:.82rem;color:var(--abu);margin:-6px 0 10px}" +
      ".b3-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;padding:0;list-style:none}" +
      ".b3-chips li{font-size:.88rem;font-weight:600;border-radius:99px;padding:3px 11px;background:#E6F1F0;color:var(--teal)}" +
      ".b3-chips li.unk{background:#FDEEEE;color:#8E1C1C;font-family:ui-monospace,Menlo,Consolas,monospace}" +
      ".b3-chips li.kenal{background:#EEF7EE;color:#1B5E20}" +
      ".b3-ringkas{margin:4px 0;font-size:.95rem}" +
      ".b3-venn{width:100%;max-width:360px;height:auto;display:block;margin:0 auto}" +
      ".b3-venn .lingkar-a{fill:var(--teal-muda);fill-opacity:.28;stroke:var(--teal);stroke-width:2}" +
      ".b3-venn .lingkar-b{fill:var(--amber);fill-opacity:.25;stroke:#B85F00;stroke-width:2}" +
      ".b3-venn .nama{font-size:15px;font-weight:800;fill:var(--teal)}" +
      ".b3-venn .kata{font-size:12px;fill:var(--tinta)}" +
      ".b3-venn .lebih{font-size:11px;fill:var(--abu);font-style:italic}" +
      ".b3-venn .jumlah{font-size:13px;font-weight:800;fill:var(--teal-2)}" +
      ".b3-rumus{font-size:1rem;margin:6px 0;font-variant-numeric:tabular-nums}" +
      ".b3-rumus strong{color:var(--teal)}" +
      ".b3-meter{height:12px;border-radius:99px;background:var(--garis);overflow:hidden;margin:6px 0 4px}" +
      ".b3-meter span{display:block;height:100%;background:var(--oranye);transition:width .2s}";
    document.head.appendChild(s);
  }
  // 0,6 ; 0,33 (dua angka desimal, koma)
  function desimal(n) { return (Math.round(n * 100) / 100).toString().replace(".", ","); }

  // Kata dari kalimat: huruf kecil, tanda baca dibuang, dipisah spasi.
  function kata(teks) {
    return teks.toLowerCase().replace(/[.,!?;:"“”'()]/g, " ").split(/\s+/).filter(Boolean);
  }
  // Anggota himpunan: jika ada koma, tiap bagian di antara koma satu anggota
  // (daftar seperti "Python, Matdis"); jika tidak, tiap kata satu anggota.
  function anggota(teks) {
    if (teks.indexOf(",") >= 0) {
      return teks.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    }
    return kata(teks);
  }
  function himpunan(daftar) {           // urutan pertama muncul dipertahankan
    var lihat = {}, h = [];
    daftar.forEach(function (x) { if (!lihat[x]) { lihat[x] = 1; h.push(x); } });
    return h;
  }
  function urut(h) { return h.slice().sort(function (a, b) { return a.localeCompare(b, "id"); }); }
  function ada(h, x) { return h.indexOf(x) >= 0; }

  /* ---------------- Lab 1: kosakata dan [UNK] (Contoh 3.14) ---------------- */
  function hitungKosakata(baris, kalimat) {
    var V = [];
    baris.forEach(function (b) { V = himpunan(V.concat(kata(b))); });
    var token = kata(kalimat), K = himpunan(token);
    return {
      V: urut(V),
      token: token,
      K: K,
      asing: urut(K.filter(function (x) { return !ada(V, x); })),
      kenal: K.filter(function (x) { return ada(V, x); }),
      ganti: token.map(function (x) { return ada(V, x) ? x : "[UNK]"; })
    };
  }

  function labKosakata(akar) {
    gaya();
    var latih = el("textarea", { "class": "b3-input", rows: 3, id: "b3-latih", spellcheck: "false" });
    latih.value = "saya suka belajar matematika\nsaya suka belajar python\nmatematika membantu belajar ai";
    var baru = el("input", { "class": "b3-input", type: "text", id: "b3-baru", spellcheck: "false" });
    baru.value = "saya suka belajar graf dan pohon";
    var kosa = el("ul", { "class": "b3-chips", "aria-label": "Kosakata" });
    var infoV = el("p", { "class": "b3-ringkas" });
    var tok = el("ul", { "class": "b3-chips", "aria-label": "Kalimat yang dibaca model" });
    var hasil = el("div", { "class": "lab-hasil", "aria-live": "polite" });
    var status = el("p", { "class": "lab-status" });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Data latih (satu kalimat per baris):" }));
    akar.appendChild(el("label", { "for": "b3-latih", "class": "b3-label", teks: "Data latih" }));
    akar.appendChild(latih);
    akar.appendChild(infoV);
    akar.appendChild(kosa);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Ketik kalimat baru untuk dibaca model:" }));
    akar.appendChild(el("label", { "for": "b3-baru", "class": "b3-label", teks: "Kalimat baru" }));
    akar.appendChild(baru);
    akar.appendChild(el("p", { "class": "b3-bantu",
      teks: "Huruf besar dianggap huruf kecil dan tanda baca dibuang. Hijau: kata dikenal. Merah: kata di luar kosakata, diganti [UNK]." }));
    akar.appendChild(tok);
    akar.appendChild(status);
    akar.appendChild(hasil);

    function gambar() {
      var r = hitungKosakata(latih.value.split("\n"), baru.value);
      infoV.innerHTML = "Kosakata <em>V</em> = gabungan kata semua kalimat latih, |<em>V</em>| = <strong>" + r.V.length + "</strong>:";
      kosa.innerHTML = "";
      r.V.forEach(function (x) { kosa.appendChild(el("li", { teks: x })); });
      tok.innerHTML = "";
      r.token.forEach(function (x, i) {
        var dikenal = r.ganti[i] !== "[UNK]";
        tok.appendChild(el("li", { "class": dikenal ? "kenal" : "unk", teks: dikenal ? x : "[UNK]",
          title: dikenal ? "dikenal" : "“" + x + "” di luar kosakata" }));
      });
      if (!r.K.length) {
        status.className = "lab-status"; status.textContent = "Ketik kalimat baru di atas."; hasil.innerHTML = ""; return;
      }
      status.className = "lab-status" + (r.asing.length ? "" : " berhasil");
      status.textContent = "Dikenal " + r.kenal.length + " dari " + r.K.length + " kata berbeda." +
        (r.asing.length ? "" : " Semua kata ada di kosakata.");
      hasil.innerHTML = "";
      hasil.appendChild(el("p", { "class": "b3-ringkas" }));
      hasil.firstChild.innerHTML = "Di luar kosakata: <em>K</em> − <em>V</em> = {" +
        r.asing.join(", ") + "}<br>Dikenal: <em>K</em> ∩ <em>V</em> = {" + urut(r.kenal).join(", ") + "}";
    }
    latih.addEventListener("input", gambar);
    baru.addEventListener("input", gambar);
    gambar();
  }

  /* ---------------- Lab 2: kemiripan Jaccard dengan diagram Venn ---------------- */
  function hitungJaccard(A, B) {
    var irisan = A.filter(function (x) { return ada(B, x); });
    var gabungan = himpunan(A.concat(B));
    return {
      hanyaA: A.filter(function (x) { return !ada(B, x); }),
      hanyaB: B.filter(function (x) { return !ada(A, x); }),
      irisan: irisan,
      gabungan: gabungan,
      J: gabungan.length ? irisan.length / gabungan.length : 1   // dua himpunan kosong: J = 1 (Definisi 3.12)
    };
  }

  function labJaccard(akar) {
    gaya();
    var CONTOH = [
      ["Dua kalimat", "saya suka belajar matematika", "matematika membantu belajar ai"],
      ["Kursus Ani dan Budi (Contoh 3.15)", "Python, Statistika, Matdis, Basis Data", "Python, Matdis, Basis Data, AI Dasar"]
    ];
    var inA = el("input", { "class": "b3-input", type: "text", id: "b3-a", spellcheck: "false" });
    var inB = el("input", { "class": "b3-input", type: "text", id: "b3-b", spellcheck: "false" });
    var pilih = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Contoh isian" });
    CONTOH.forEach(function (c, i) {
      var bt = el("button", { type: "button", teks: c[0] });
      bt.addEventListener("click", function () { inA.value = c[1]; inB.value = c[2]; tanda(i); gambar(); });
      pilih.appendChild(bt);
    });
    function tanda(i) {
      [].forEach.call(pilih.children, function (b, j) { b.setAttribute("aria-pressed", i === j ? "true" : "false"); });
    }

    var venn = sv("svg", { viewBox: "0 0 360 230", "class": "b3-venn", role: "img",
      "aria-label": "Diagram Venn himpunan A dan B" });
    venn.appendChild(sv("circle", { cx: 130, cy: 120, r: 95, "class": "lingkar-a" }));
    venn.appendChild(sv("circle", { cx: 230, cy: 120, r: 95, "class": "lingkar-b" }));
    var lA = sv("text", { x: 52, y: 26, "class": "nama" }); lA.textContent = "A";
    var lB = sv("text", { x: 300, y: 26, "class": "nama" }); lB.textContent = "B";
    venn.appendChild(lA); venn.appendChild(lB);
    var daerah = { hanyaA: sv("g"), irisan: sv("g"), hanyaB: sv("g") };
    Object.keys(daerah).forEach(function (k) { venn.appendChild(daerah[k]); });

    var rumus = el("div", { "class": "b3-rumus", "aria-live": "polite" });
    var meter = el("div", { "class": "b3-meter", "aria-hidden": "true" }, [el("span")]);
    var status = el("p", { "class": "lab-status" });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Isi dua himpunan, atau pilih contoh:" }));
    akar.appendChild(pilih);
    akar.appendChild(el("label", { "for": "b3-a", "class": "b3-label", teks: "Himpunan A" }));
    akar.appendChild(inA);
    akar.appendChild(el("label", { "for": "b3-b", "class": "b3-label", teks: "Himpunan B" }));
    akar.appendChild(inB);
    akar.appendChild(el("p", { "class": "b3-bantu",
      teks: "Tanpa koma, setiap kata menjadi satu anggota. Dengan koma, setiap bagian di antara koma menjadi satu anggota (misalnya daftar kursus)." }));
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Lihat irisan, gabungan, dan nilai Jaccard:" }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [venn]),
      el("div", { "class": "lab-kanan" }, [rumus, meter, status])
    ]));

    function isiDaerah(g, kataList, x, yAtas) {
      g.innerHTML = "";
      var maks = 6;
      kataList.slice(0, maks).forEach(function (w, i) {
        var t = sv("text", { x: x, y: yAtas + i * 16, "text-anchor": "middle", "class": "kata" });
        t.textContent = w.length > 12 ? w.slice(0, 11) + "…" : w;
        g.appendChild(t);
      });
      if (kataList.length > maks) {
        var t2 = sv("text", { x: x, y: yAtas + maks * 16, "text-anchor": "middle", "class": "lebih" });
        t2.textContent = "+" + (kataList.length - maks) + " lagi";
        g.appendChild(t2);
      }
      var j = sv("text", { x: x, y: 214, "text-anchor": "middle", "class": "jumlah" });
      j.textContent = kataList.length;
      g.appendChild(j);
    }

    function gambar() {
      var A = himpunan(anggota(inA.value)), B = himpunan(anggota(inB.value));
      var r = hitungJaccard(A, B);
      isiDaerah(daerah.hanyaA, r.hanyaA, 82, 78);
      isiDaerah(daerah.irisan, r.irisan, 180, 78);
      isiDaerah(daerah.hanyaB, r.hanyaB, 278, 78);
      var a = r.irisan.length, u = r.gabungan.length;
      rumus.innerHTML =
        "<p>|A| = " + A.length + ", |B| = " + B.length + "</p>" +
        "<p>|A ∩ B| = <strong>" + a + "</strong> (bagian tengah)</p>" +
        "<p>|A ∪ B| = " + A.length + " + " + B.length + " − " + a + " = <strong>" + u + "</strong> (Teorema 3.3)</p>" +
        "<p>J(A, B) = " + (u ? a + "/" + u + " ≈ " : "") + "<strong>" + desimal(r.J) + "</strong></p>";
      meter.firstChild.style.width = Math.round(r.J * 100) + "%";
      status.className = "lab-status";
      status.textContent = !u ? "Kedua himpunan kosong; menurut Definisi 3.12, J = 1."
        : r.J === 1 ? "Kedua himpunan sama persis."
          : r.J === 0 ? "Tidak ada anggota bersama: kedua himpunan saling lepas."
            : "Makin dekat ke 1, makin mirip kedua himpunan.";
    }
    inA.addEventListener("input", function () { tanda(-1); gambar(); });
    inB.addEventListener("input", function () { tanda(-1); gambar(); });
    inA.value = CONTOH[0][1]; inB.value = CONTOH[0][2]; tanda(0);
    gambar();
  }

  if (typeof module !== "undefined") {           // untuk uji dengan node
    module.exports = { kata: kata, anggota: anggota, himpunan: himpunan,
      hitungKosakata: hitungKosakata, hitungJaccard: hitungJaccard, desimal: desimal };
    return;
  }
  function mulai() {
    document.querySelectorAll('[data-lab="b3-kosakata"]').forEach(function (a) { a.innerHTML = ""; labKosakata(a); });
    document.querySelectorAll('[data-lab="b3-jaccard"]').forEach(function (a) { a.innerHTML = ""; labJaccard(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
