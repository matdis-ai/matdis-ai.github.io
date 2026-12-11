/* Lab Bab 4 (Subbab 4.7 Jembatan ke AI): satu lapis jaringan saraf z = Wx + b
   (Contoh 4.15 dan 4.16) dan sifat relasi lewat matriks 0/1 (Subbab 4.5, 4.7.3).
   Soal worksheet WS-04 dan Latihan Bab 4 sengaja tidak dimuat sebagai contoh. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var SUB = ["₁", "₂", "₃", "₄", "₅", "₆"];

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
  function angka(n) {                       // −1 ; 0,5
    var s = (Math.round(n * 100) / 100).toString().replace(".", ",");
    return s === "-0" ? "0" : s.replace("-", "−");
  }
  function kurung(n) { return n < 0 ? "(" + angka(n) + ")" : angka(n); }
  function gaya() {
    if (document.getElementById("b4-gaya")) return;
    var s = el("style", { id: "b4-gaya" });
    s.textContent =
      ".b4-form{display:grid;grid-template-columns:auto repeat(3,minmax(0,1fr)) 10px minmax(0,1fr);gap:6px;align-items:center;max-width:340px}" +
      ".b4-form .kepala-kol{font-size:.8rem;font-weight:700;color:var(--teal-2);text-align:center}" +
      ".b4-form .kepala-bar{font-size:.85rem;font-weight:700;color:var(--teal)}" +
      ".b4-form .kepala-bar.aktif{color:var(--oranye)}" +
      ".b4-num{width:100%;min-width:0;font:inherit;font-weight:700;text-align:center;color:var(--teal);background:#FFFBF5;" +
      "border:1.5px solid var(--garis);border-radius:8px;padding:5px 2px}" +
      ".b4-num:focus{outline:2px solid var(--oranye);outline-offset:1px}" +
      ".b4-num.sorot{border-color:var(--oranye);background:#FFF1DE}" +
      ".b4-langkah{margin:8px 0;font-variant-numeric:tabular-nums}" +
      ".b4-langkah p{margin:4px 0;padding:6px 10px;border-radius:8px;background:#FFFBF5;border:1px solid var(--garis)}" +
      ".b4-langkah p.baru{border-color:var(--oranye);background:#FFF1DE}" +
      ".b4-tombol{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}" +
      ".b4-tombol .tombol{margin:0}" +
      ".b4-jaringan{width:100%;max-width:320px;height:auto;display:block;margin:0 auto}" +
      ".b4-jaringan line{stroke:#CFC3B2;stroke-width:2.5}" +
      ".b4-jaringan line.sorot{stroke:var(--oranye);stroke-width:4}" +
      ".b4-jaringan circle{fill:#fff;stroke:var(--teal);stroke-width:3}" +
      ".b4-jaringan circle.nyala{fill:var(--oranye);stroke:#B85F00}" +
      ".b4-jaringan .bobot{font-size:12px;font-weight:700;fill:var(--teal-2)}" +
      ".b4-jaringan .nilai{font-size:15px;font-weight:800;fill:var(--teal)}" +
      ".b4-jaringan .nama{font-size:13px;font-style:italic;fill:var(--teal)}" +
      ".b4-lapis2{margin-top:12px;padding-top:10px;border-top:1px dashed var(--garis)}" +
      ".b4-v{display:flex;gap:8px;align-items:center;margin:6px 0}" +
      ".b4-v .b4-num{width:3.4em}" +
      ".b4-matriks{border-collapse:separate;border-spacing:4px;margin:4px auto}" +
      ".b4-matriks th{font-size:.85rem;color:var(--teal-2);font-weight:700;padding:0 2px}" +
      ".b4-sel{width:38px;height:38px;font:inherit;font-weight:800;font-size:1rem;cursor:pointer;border-radius:8px;" +
      "border:1.5px solid var(--garis);background:#fff;color:#B9AE9F}" +
      ".b4-sel[aria-pressed=true]{background:var(--teal);border-color:var(--teal);color:#fff}" +
      ".b4-sel.diag{box-shadow:inset 0 0 0 2px var(--amber)}" +
      ".b4-sel.pelanggar{outline:3px dashed #C62828;outline-offset:1px}" +
      ".b4-sel:focus-visible{outline:3px solid var(--oranye);outline-offset:1px}" +
      ".b4-sifat td:nth-child(2){font-weight:800;text-align:center}" +
      ".b4-sifat td:nth-child(3){text-align:left;font-size:.85rem}" +
      ".b4-sifat .ya{color:#2E7D32}.b4-sifat .tidak{color:#C62828}" +
      ".b4-graf{width:100%;max-width:260px;height:auto;display:block;margin:8px auto 0}" +
      ".b4-graf .busur{stroke:var(--teal);stroke-width:2;fill:none}" +
      ".b4-graf circle.simpul{fill:#fff;stroke:var(--teal);stroke-width:2.5}" +
      ".b4-graf text{font-size:14px;font-weight:800;fill:var(--teal)}";
    document.head.appendChild(s);
  }

  /* ---------------- Fungsi murni (diuji dengan node) ---------------- */
  function kaliMatriksVektor(W, x) {
    return W.map(function (baris) { return baris.reduce(function (s, w, j) { return s + w * x[j]; }, 0); });
  }
  function lapis(W, b, x) {
    var Wx = kaliMatriksVektor(W, x);
    var z = Wx.map(function (v, i) { return v + b[i]; });
    return { Wx: Wx, z: z, aktif: z.map(function (v) { return v > 0 ? 1 : 0; }) };
  }
  function kaliVW(V, W) {                       // V: 1 x m, W: m x n -> 1 x n
    return W[0].map(function (_, j) { return V.reduce(function (s, v, i) { return s + v * W[i][j]; }, 0); });
  }

  // Sifat relasi dari matriks 0/1 M (n x n). Mengembalikan {ya, pelanggar, alasan}.
  function sifatRelasi(M) {
    var n = M.length, i, j, k;
    var hasil = {};
    hasil.refleksif = { ya: true };
    for (i = 0; i < n; i++) if (!M[i][i]) { hasil.refleksif = { ya: false, pelanggar: [[i, i]], kasus: [i] }; break; }
    hasil.simetris = { ya: true };
    luar1: for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if (M[i][j] && !M[j][i]) { hasil.simetris = { ya: false, pelanggar: [[i, j]], kasus: [i, j] }; break luar1; }
    }
    hasil.antisimetris = { ya: true };
    luar2: for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if (i !== j && M[i][j] && M[j][i]) { hasil.antisimetris = { ya: false, pelanggar: [[i, j], [j, i]], kasus: [i, j] }; break luar2; }
    }
    hasil.transitif = { ya: true };
    luar3: for (i = 0; i < n; i++) for (j = 0; j < n; j++) for (k = 0; k < n; k++) {
      if (M[i][j] && M[j][k] && !M[i][k]) { hasil.transitif = { ya: false, pelanggar: [[i, j], [j, k]], kasus: [i, j, k] }; break luar3; }
    }
    hasil.ekuivalen = hasil.refleksif.ya && hasil.simetris.ya && hasil.transitif.ya;
    hasil.urutanParsial = hasil.refleksif.ya && hasil.antisimetris.ya && hasil.transitif.ya;
    if (hasil.ekuivalen) {
      var kelas = [], sudah = {};
      for (i = 0; i < n; i++) {
        var kls = [];
        for (j = 0; j < n; j++) if (M[i][j]) kls.push(j);
        var kunci = kls.join(",");
        if (!sudah[kunci]) { sudah[kunci] = 1; kelas.push(kls); }
      }
      hasil.kelas = kelas;
    }
    return hasil;
  }
  function relasiDari(n, aturan) {             // anggota 1..n
    var M = [];
    for (var a = 1; a <= n; a++) {
      var baris = [];
      for (var b = 1; b <= n; b++) baris.push(aturan(a, b) ? 1 : 0);
      M.push(baris);
    }
    return M;
  }

  /* ---------------- Lab 1: satu lapis z = Wx + b ---------------- */
  function labLapis(akar) {
    gaya();
    // Bobot dan bias Contoh 4.15; masukan awal sengaja berbeda dari contoh.
    var s = { W: [[2, -1, 3], [-1, 2, 0]], b: [-4, 0], x: [0, 1, 1], V: [1, 2], langkah: 5, lapis2: false };

    var form = el("div", { "class": "b4-form", role: "group", "aria-label": "Bobot, bias, dan masukan" });
    var inW = [[], []], inB = [], inX = [], kepalaBaris = [];
    form.appendChild(el("span"));
    ["x₁", "x₂", "x₃"].forEach(function (t) { form.appendChild(el("span", { "class": "kepala-kol", teks: "w untuk " + t })); });
    form.appendChild(el("span"));
    form.appendChild(el("span", { "class": "kepala-kol", teks: "bias b" }));
    function kotak(label, nilai, ubah) {
      var inp = el("input", { "class": "b4-num", type: "number", step: "1", value: nilai, "aria-label": label, inputmode: "numeric" });
      inp.addEventListener("input", function () {
        var v = parseFloat(inp.value.replace(",", "."));
        if (!isNaN(v)) { ubah(v); gambar(); }
      });
      return inp;
    }
    [0, 1].forEach(function (i) {
      var kb = el("span", { "class": "kepala-bar", teks: "Neuron " + (i + 1) });
      kepalaBaris.push(kb); form.appendChild(kb);
      [0, 1, 2].forEach(function (j) {
        var inp = kotak("Bobot neuron " + (i + 1) + " untuk x" + (j + 1), s.W[i][j], function (v) { s.W[i][j] = v; });
        inW[i].push(inp); form.appendChild(inp);
      });
      form.appendChild(el("span"));
      var ib = kotak("Bias neuron " + (i + 1), s.b[i], function (v) { s.b[i] = v; });
      inB.push(ib); form.appendChild(ib);
    });
    form.appendChild(el("span", { "class": "kepala-bar", teks: "Masukan x" }));
    [0, 1, 2].forEach(function (j) {
      var inp = kotak("Masukan x" + (j + 1), s.x[j], function (v) { s.x[j] = v; });
      inX.push(inp); form.appendChild(inp);
    });

    // Diagram seperti Gambar 4.2: 3 masukan, 2 neuron
    var POS_X = [[40, 40], [40, 120], [40, 200]], POS_N = [[230, 75], [230, 165]];
    var svg = sv("svg", { viewBox: "0 0 320 240", "class": "b4-jaringan", role: "img",
      "aria-label": "Satu lapis jaringan saraf: 3 masukan dan 2 neuron" });
    var garis = [[], []], labelW = [[], []];
    [0, 1].forEach(function (i) {
      [0, 1, 2].forEach(function (j) {
        var l = sv("line", { x1: POS_X[j][0], y1: POS_X[j][1], x2: POS_N[i][0], y2: POS_N[i][1] });
        svg.appendChild(l); garis[i].push(l);
      });
    });
    [0, 1].forEach(function (i) {
      [0, 1, 2].forEach(function (j) {
        var t = 0.32;                       // label bobot dekat masukan
        var lx = POS_X[j][0] + t * (POS_N[i][0] - POS_X[j][0]);
        var ly = POS_X[j][1] + t * (POS_N[i][1] - POS_X[j][1]) - 4;
        var tx = sv("text", { x: lx, y: ly, "text-anchor": "middle", "class": "bobot" });
        svg.appendChild(tx); labelW[i].push(tx);
      });
    });
    var nodeX = POS_X.map(function (p, j) {
      var c = sv("circle", { cx: p[0], cy: p[1], r: 20 });
      var t = sv("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", "class": "nilai" });
      var n = sv("text", { x: p[0], y: p[1] - 26, "text-anchor": "middle", "class": "nama" });
      n.textContent = "x" + SUB[j];
      svg.appendChild(c); svg.appendChild(t); svg.appendChild(n);
      return t;
    });
    var nodeN = POS_N.map(function (p, i) {
      var c = sv("circle", { cx: p[0], cy: p[1], r: 24 });
      var t = sv("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", "class": "nilai" });
      var n = sv("text", { x: p[0] + 34, y: p[1] + 5, "class": "nama" });
      svg.appendChild(c); svg.appendChild(t); svg.appendChild(n);
      return { c: c, t: t, n: n };
    });

    var langkahBox = el("div", { "class": "b4-langkah", "aria-live": "polite" });
    var status = el("p", { "class": "lab-status" });
    var tLangkah = el("button", { type: "button", "class": "tombol" });
    var tSemua = el("button", { type: "button", "class": "tombol kedua", teks: "Tampilkan semua" });
    var tContoh = el("button", { type: "button", "class": "tombol kedua", teks: "Pakai angka Contoh 4.15" });
    tLangkah.addEventListener("click", function () { s.langkah = s.langkah >= 5 ? 1 : s.langkah + 1; gambar(); });
    tSemua.addEventListener("click", function () { s.langkah = 5; gambar(); });
    tContoh.addEventListener("click", function () {
      s.W = [[2, -1, 3], [-1, 2, 0]]; s.b = [-4, 0]; s.x = [1, 0, 1]; s.langkah = 1; isiForm(); gambar();
    });

    // Lapis kedua tanpa fungsi aktivasi (Contoh 4.16)
    var tLapis2 = el("button", { type: "button", "class": "tombol kedua", "aria-pressed": "false",
      teks: "Tambah lapis kedua tanpa fungsi aktivasi" });
    var boxV = el("div", { "class": "b4-lapis2", hidden: "" });
    var inV = s.V.map(function (v, i) {
      return kotak("Bobot lapis kedua v" + (i + 1), v, function (nv) { s.V[i] = nv; });
    });
    var hasilV = el("div", { "class": "b4-langkah", "aria-live": "polite" });
    boxV.appendChild(el("p", { "class": "lab-langkah", teks: "Lapis kedua menerima Wx apa adanya, dengan bobot V (1 × 2):" }));
    boxV.appendChild(el("div", { "class": "b4-v" }, [el("span", { "class": "kepala-bar", teks: "V = [" }), inV[0], inV[1], el("span", { "class": "kepala-bar", teks: "]" })]));
    boxV.appendChild(hasilV);
    tLapis2.addEventListener("click", function () {
      s.lapis2 = !s.lapis2;
      tLapis2.setAttribute("aria-pressed", s.lapis2 ? "true" : "false");
      if (s.lapis2) boxV.removeAttribute("hidden"); else boxV.setAttribute("hidden", "");
      gambar();
    });

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Ubah bobot, bias, atau masukan (boleh bilangan negatif):" }));
    akar.appendChild(form);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Hitung z = Wx + b baris demi baris:" }));
    akar.appendChild(el("div", { "class": "b4-tombol" }, [tLangkah, tSemua, tContoh]));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [svg]),
      el("div", { "class": "lab-kanan" }, [langkahBox, status])
    ]));
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "3. Mengapa fungsi aktivasi diperlukan? (Contoh 4.16)" }));
    akar.appendChild(el("div", { "class": "b4-tombol" }, [tLapis2]));
    akar.appendChild(boxV);

    function isiForm() {
      [0, 1].forEach(function (i) {
        [0, 1, 2].forEach(function (j) { inW[i][j].value = s.W[i][j]; });
        inB[i].value = s.b[i];
      });
      [0, 1, 2].forEach(function (j) { inX[j].value = s.x[j]; });
    }

    function suku(i) {
      return s.W[i].map(function (w, j) { return kurung(w) + "·" + kurung(s.x[j]); }).join(" + ");
    }

    function gambar() {
      var r = lapis(s.W, s.b, s.x);
      // Langkah: 1 = baris 1 dari Wx, 2 = baris 2, 3 = tambah b, 4 = aktivasi, 5 = semua
      var L = s.langkah;
      var sorotBaris = L === 1 ? 0 : L === 2 ? 1 : -1;
      tLangkah.textContent = L >= 5 ? "Mulai langkah demi langkah" : "Langkah berikutnya (" + L + "/4)";

      [0, 1].forEach(function (i) {
        kepalaBaris[i].className = "kepala-bar" + (sorotBaris === i ? " aktif" : "");
        inW[i].forEach(function (inp) { inp.classList.toggle("sorot", sorotBaris === i); });
        inB[i].classList.toggle("sorot", L === 3);
        garis[i].forEach(function (g, j) {
          g.setAttribute("class", sorotBaris === i ? "sorot" : "");
          labelW[i][j].textContent = angka(s.W[i][j]);
        });
        var tampakZ = L >= 3, tampakAktif = L >= 4;
        nodeN[i].t.textContent = tampakAktif ? r.aktif[i] : "";
        nodeN[i].c.setAttribute("class", tampakAktif && r.aktif[i] ? "nyala" : "");
        nodeN[i].n.textContent = tampakZ ? "z" + SUB[i] + " = " + angka(r.z[i]) : "z" + SUB[i];
      });
      inX.forEach(function (inp) { inp.classList.toggle("sorot", sorotBaris >= 0); });
      nodeX.forEach(function (t, j) { t.textContent = angka(s.x[j]); });

      var p = [];
      p.push(["Baris 1 dari Wx: " + suku(0) + " = <strong>" + angka(r.Wx[0]) + "</strong>", L === 1]);
      if (L >= 2) p.push(["Baris 2 dari Wx: " + suku(1) + " = <strong>" + angka(r.Wx[1]) + "</strong>", L === 2]);
      if (L >= 3) p.push(["Tambah bias: z = Wx + b = (" + angka(r.Wx[0]) + " + " + kurung(s.b[0]) + ", " +
        angka(r.Wx[1]) + " + " + kurung(s.b[1]) + ") = <strong>(" + angka(r.z[0]) + ", " + angka(r.z[1]) + ")</strong>", L === 3]);
      if (L >= 4) p.push(["Fungsi aktivasi langkah: neuron aktif jika z &gt; 0. " +
        [0, 1].map(function (i) {
          return "z" + SUB[i] + " = " + angka(r.z[i]) + (r.z[i] > 0 ? " &gt; 0, aktif" : " ≤ 0, tidak aktif");
        }).join("; ") + ".", L === 4]);
      langkahBox.innerHTML = p.map(function (q) { return '<p class="' + (q[1] ? "baru" : "") + '">' + q[0] + "</p>"; }).join("");
      status.className = "lab-status";
      status.textContent = L >= 4 ? "Keluaran lapis: (" + r.aktif.join(", ") + "). Lapis ini punya 2 × 3 = 6 bobot dan 2 bias." : "";

      if (s.lapis2) {
        var vwx = s.V[0] * r.Wx[0] + s.V[1] * r.Wx[1];
        var VW = kaliVW(s.V, s.W);
        var vw_x = VW.reduce(function (a, v, j) { return a + v * s.x[j]; }, 0);
        hasilV.innerHTML =
          "<p>V(Wx) = " + kurung(s.V[0]) + "·" + kurung(r.Wx[0]) + " + " + kurung(s.V[1]) + "·" + kurung(r.Wx[1]) +
          " = <strong>" + angka(vwx) + "</strong></p>" +
          "<p>VW = [" + VW.map(angka).join("  ") + "], jadi (VW)x = " +
          VW.map(function (v, j) { return kurung(v) + "·" + kurung(s.x[j]); }).join(" + ") +
          " = <strong>" + angka(vw_x) + "</strong></p>" +
          '<p class="baru">Hasilnya sama, berapa pun angka yang Anda isi: dua lapis tanpa fungsi aktivasi setara dengan satu lapis berbobot VW. Menambah lapis tidak menambah kemampuan.</p>';
      }
    }
    gambar();
  }

  /* ---------------- Lab 2: sifat relasi dari matriks 0/1 ---------------- */
  var PRESET = {
    bagi: { n: 4, judul: "Habis membagi (Contoh 4.13)", aturan: function (a, b) { return b % a === 0; } },
    mod3: { n: 6, judul: "Kongruen modulo 3 (Contoh 4.14)", aturan: function (a, b) { return (a - b) % 3 === 0; } },
    sama: { judul: "Sama dengan (=)", aturan: function (a, b) { return a === b; } },
    kosong: { judul: "Kosongkan", aturan: function () { return false; } }
  };

  function labRelasi(akar) {
    gaya();
    var s = { n: 4, M: relasiDari(4, PRESET.bagi.aturan), sorot: null };

    var pilihN = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Banyak anggota A" });
    [3, 4, 5, 6].forEach(function (n) {
      var bt = el("button", { type: "button", "data-n": n, teks: "A = {1, …, " + n + "}" });
      bt.addEventListener("click", function () {
        var lama = s.M;
        s.n = n;
        s.M = relasiDari(n, function (a, b) { return lama[a - 1] && lama[a - 1][b - 1]; });
        s.sorot = null; gambar(true);
      });
      pilihN.appendChild(bt);
    });
    var pilihP = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Contoh relasi" });
    Object.keys(PRESET).forEach(function (k) {
      var p = PRESET[k];
      var bt = el("button", { type: "button", teks: p.judul });
      bt.addEventListener("click", function () {
        if (p.n) s.n = p.n;
        s.M = relasiDari(s.n, p.aturan); s.sorot = null; gambar(true);
      });
      pilihP.appendChild(bt);
    });

    var tabelM = el("table", { "class": "b4-matriks", role: "grid", "aria-label": "Matriks relasi; klik sel untuk mengganti 0 dan 1" });
    var tabelSifat = el("table", { "class": "lab-tabel b4-sifat" });
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var graf = sv("svg", { viewBox: "0 0 260 260", "class": "b4-graf", role: "img", "aria-label": "Graf berarah relasi" });
    var defs = sv("defs");
    var mk = sv("marker", { id: "b4-panah", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
    mk.appendChild(sv("path", { d: "M0,0 L10,5 L0,10 z", fill: "#004045" }));
    defs.appendChild(mk);
    var gGraf = sv("g");
    graf.appendChild(defs); graf.appendChild(gGraf);

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Pilih banyak anggota dan contoh relasi:" }));
    akar.appendChild(pilihN);
    akar.appendChild(el("div", { style: "height:8px" }));
    akar.appendChild(pilihP);
    akar.appendChild(el("p", { "class": "lab-langkah",
      teks: "2. Klik sel untuk mengganti 0 dan 1 (sel baris a, kolom b bernilai 1 jika (a, b) ∈ R). Tombol panah memindahkan pilihan sel:" }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [tabelM, graf]),
      el("div", { "class": "lab-kanan" }, [tabelSifat, status])
    ]));

    var sel = [];
    function bangunMatriks() {
      tabelM.innerHTML = "";
      sel = [];
      var kepala = el("tr", {}, [el("th", { teks: "R" })]);
      for (var b = 1; b <= s.n; b++) kepala.appendChild(el("th", { scope: "col", teks: b }));
      tabelM.appendChild(kepala);
      for (var a = 0; a < s.n; a++) {
        var tr = el("tr", {}, [el("th", { scope: "row", teks: a + 1 })]);
        sel.push([]);
        for (var c = 0; c < s.n; c++) {
          var bt = el("button", { type: "button", "class": "b4-sel" + (a === c ? " diag" : "") });
          (function (i, j, tombol) {
            tombol.addEventListener("click", function () { s.M[i][j] = s.M[i][j] ? 0 : 1; s.sorot = null; gambar(false); });
            tombol.addEventListener("keydown", function (ev) {
              var d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[ev.key];
              if (!d) return;
              ev.preventDefault();
              var ni = Math.min(s.n - 1, Math.max(0, i + d[0])), nj = Math.min(s.n - 1, Math.max(0, j + d[1]));
              sel[ni][nj].focus();
            });
          })(a, c, bt);
          sel[a].push(bt);
          tr.appendChild(el("td", {}, [bt]));
        }
        tabelM.appendChild(tr);
      }
    }

    function pasangan(i, j) { return "(" + (i + 1) + ", " + (j + 1) + ")"; }
    function alasan(nama, h) {
      var k = h.kasus;
      if (h.ya) {
        return { refleksif: "Setiap (a, a) ada: diagonal semuanya 1.",
          simetris: "Setiap (a, b) punya pasangan balik (b, a).",
          antisimetris: "Tidak ada (a, b) dan (b, a) sekaligus untuk a ≠ b.",
          transitif: "Setiap (a, b) dan (b, c) diikuti (a, c)." }[nama];
      }
      return { refleksif: pasangan(k[0], k[0]) + " tidak ada.",
        simetris: pasangan(k[0], k[1]) + " ada, tetapi " + pasangan(k[1], k[0]) + " tidak.",
        antisimetris: pasangan(k[0], k[1]) + " dan " + pasangan(k[1], k[0]) + " keduanya ada, padahal " + (k[0] + 1) + " ≠ " + (k[1] + 1) + ".",
        transitif: pasangan(k[0], k[1]) + " dan " + pasangan(k[1], k[2]) + " ada, tetapi " + pasangan(k[0], k[2]) + " tidak." }[nama];
    }

    function gambarGraf() {
      gGraf.innerHTML = "";
      var n = s.n, cx = 130, cy = 130, R = 88, r = 15, pos = [];
      for (var i = 0; i < n; i++) {
        var t = -Math.PI / 2 + 2 * Math.PI * i / n;
        pos.push([cx + R * Math.cos(t), cy + R * Math.sin(t), t]);
      }
      for (i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        if (!s.M[i][j]) continue;
        if (i === j) {                       // gelang di luar lingkaran simpul
          var t2 = pos[i][2], lx = pos[i][0] + 22 * Math.cos(t2), ly = pos[i][1] + 22 * Math.sin(t2);
          gGraf.appendChild(sv("circle", { cx: lx, cy: ly, r: 11, "class": "busur" }));
          continue;
        }
        var x1 = pos[i][0], y1 = pos[i][1], x2 = pos[j][0], y2 = pos[j][1];
        var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d;
        var bolak = s.M[j][i] ? 7 : 0;        // geser jika ada busur balik
        var ox = -uy * bolak, oy = ux * bolak;
        gGraf.appendChild(sv("line", { x1: x1 + ux * r + ox, y1: y1 + uy * r + oy, x2: x2 - ux * (r + 2) + ox, y2: y2 - uy * (r + 2) + oy,
          "class": "busur", "marker-end": "url(#b4-panah)" }));
      }
      pos.forEach(function (p, i) {
        gGraf.appendChild(sv("circle", { cx: p[0], cy: p[1], r: r, "class": "simpul" }));
        var t = sv("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle" }); t.textContent = i + 1;
        gGraf.appendChild(t);
      });
    }

    function gambar(bangun) {
      if (bangun || sel.length !== s.n) bangunMatriks();
      [].forEach.call(pilihN.children, function (b) { b.setAttribute("aria-pressed", +b.getAttribute("data-n") === s.n ? "true" : "false"); });
      var h = sifatRelasi(s.M);
      var langgar = {};
      if (s.sorot && h[s.sorot] && !h[s.sorot].ya) h[s.sorot].pelanggar.forEach(function (p) { langgar[p[0] + "," + p[1]] = 1; });
      for (var i = 0; i < s.n; i++) for (var j = 0; j < s.n; j++) {
        var bt = sel[i][j], v = s.M[i][j];
        bt.textContent = v;
        bt.setAttribute("aria-pressed", v ? "true" : "false");
        bt.setAttribute("aria-label", pasangan(i, j) + (v ? " ada di R" : " tidak ada di R"));
        bt.classList.toggle("pelanggar", !!langgar[i + "," + j]);
      }
      var nama = ["refleksif", "simetris", "antisimetris", "transitif"];
      tabelSifat.innerHTML = "<thead><tr><th>Sifat</th><th></th><th>Alasan</th></tr></thead>";
      var tb = el("tbody");
      nama.forEach(function (k) {
        var tr = el("tr");
        var judul = k.charAt(0).toUpperCase() + k.slice(1);
        var td1 = el("td");
        if (h[k].ya) td1.textContent = judul;
        else {
          var tt = el("button", { type: "button", "class": "tautan", teks: judul, title: "Tandai pasangan penyebabnya di matriks" });
          tt.addEventListener("click", function () { s.sorot = s.sorot === k ? null : k; gambar(false); });
          td1.appendChild(tt);
        }
        tr.appendChild(td1);
        tr.appendChild(el("td", { "class": h[k].ya ? "ya" : "tidak", teks: h[k].ya ? "Ya" : "Tidak" }));
        tr.appendChild(el("td", { teks: alasan(k, h[k]) }));
        tb.appendChild(tr);
      });
      tabelSifat.appendChild(tb);
      var banyak = s.M.reduce(function (a, b) { return a + b.reduce(function (x, y) { return x + y; }, 0); }, 0);
      var teks = "|R| = " + banyak + " pasangan. ";
      if (h.ekuivalen) teks += "Relasi ekuivalen. Kelas ekuivalen: " +
        h.kelas.map(function (k) { return "{" + k.map(function (x) { return x + 1; }).join(", ") + "}"; }).join(", ") + ".";
      else if (h.urutanParsial) teks += "Relasi urutan parsial (refleksif, antisimetris, transitif).";
      else teks += "Bukan relasi ekuivalen dan bukan urutan parsial.";
      status.className = "lab-status" + (h.ekuivalen || h.urutanParsial ? " berhasil" : "");
      status.textContent = teks + (nama.some(function (k) { return !h[k].ya; }) ? " Klik nama sifat yang “Tidak” untuk menandai penyebabnya." : "");
      gambarGraf();
    }
    gambar(true);
  }

  if (typeof module !== "undefined") {           // untuk uji dengan node
    module.exports = { lapis: lapis, kaliVW: kaliVW, sifatRelasi: sifatRelasi, relasiDari: relasiDari, angka: angka };
    return;
  }
  function mulai() {
    document.querySelectorAll('[data-lab="b4-lapis"]').forEach(function (a) { a.innerHTML = ""; labLapis(a); });
    document.querySelectorAll('[data-lab="b4-relasi"]').forEach(function (a) { a.innerHTML = ""; labRelasi(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
