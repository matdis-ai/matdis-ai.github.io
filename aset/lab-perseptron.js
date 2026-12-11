/* Lab Bab 7: perseptron sebagai gerbang logika dan jaringan dua lapis untuk XOR.
   Sesuai Subbab 7.6: y = 1 jika w1*x1 + w2*x2 + b > 0. Bobot pada kisi
   -3; -2,5; ...; 3 seperti Contoh 7.22 (13^3 = 2197 kombinasi). */
(function () {
  "use strict";
  var MASUK = [[0, 0], [0, 1], [1, 0], [1, 1]];
  var TARGET = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0], XOR: [0, 1, 1, 0] };
  var NS = "http://www.w3.org/2000/svg";

  function angka(n) {            // 0,5 dan tanda minus asli
    var s = (Math.round(n * 10) / 10).toString().replace(".", ",");
    return s === "-0" ? "0" : s.replace("-", "−");
  }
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
  function keluaran(w1, w2, b) {
    return MASUK.map(function (m) { return w1 * m[0] + w2 * m[1] + b > 0 ? 1 : 0; });
  }
  function sama(a, b) { return a.every(function (v, i) { return v === b[i]; }); }

  /* ---------------- Lab 1: satu perseptron ---------------- */
  function labPerseptron(akar) {
    var s = { w1: 1, w2: -1, b: 0, target: "AND", geser: 0 };

    var tombolTarget = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Gerbang target" });
    Object.keys(TARGET).forEach(function (t) {
      var bt = el("button", { type: "button", "data-t": t, teks: t });
      bt.addEventListener("click", function () { s.target = t; s.geser = 0; hasilCari.textContent = ""; gambar(); });
      tombolTarget.appendChild(bt);
    });

    // Plot: x1, x2 dari -0,5 sampai 1,5; 150 px per satuan
    var px = function (x) { return (x + 0.5) * 150; };
    var py = function (y) { return 300 - (y + 0.5) * 150; };
    var plot = sv("svg", { viewBox: "0 0 300 300", "class": "lab-plot", role: "img",
      "aria-label": "Bidang x1, x2 dengan garis keputusan perseptron" });
    var defs = sv("defs");
    var cp = sv("clipPath", { id: "potong-plot" });
    cp.appendChild(sv("rect", { x: 0, y: 0, width: 300, height: 300 }));
    defs.appendChild(cp); plot.appendChild(defs);
    plot.appendChild(sv("rect", { x: 0, y: 0, width: 300, height: 300, "class": "latar" }));
    var daerah = sv("polygon", { "class": "daerah" });
    plot.appendChild(daerah);
    [0, 1].forEach(function (v) {
      plot.appendChild(sv("line", { x1: px(v), y1: 0, x2: px(v), y2: 300, "class": "kisi" }));
      plot.appendChild(sv("line", { x1: 0, y1: py(v), x2: 300, y2: py(v), "class": "kisi" }));
    });
    var garis = sv("line", { "class": "garis-keputusan", "clip-path": "url(#potong-plot)" });
    plot.appendChild(garis);
    var lx = sv("text", { x: 292, y: py(0) - 8, "class": "sumbu", "text-anchor": "end" }); lx.textContent = "x₁";
    var ly = sv("text", { x: px(0) + 8, y: 16, "class": "sumbu" }); ly.textContent = "x₂";
    plot.appendChild(lx); plot.appendChild(ly);
    var titik = MASUK.map(function (m) {
      var g = sv("g");
      var cincin = sv("circle", { cx: px(m[0]), cy: py(m[1]), r: 16, "class": "cincin-salah" });
      var c = sv("circle", { cx: px(m[0]), cy: py(m[1]), r: 9 });
      var t = sv("text", { x: px(m[0]), y: py(m[1]) + 30, "class": "label-titik", "text-anchor": "middle" });
      t.textContent = "(" + m[0] + ", " + m[1] + ")";
      g.appendChild(cincin); g.appendChild(c); g.appendChild(t); plot.appendChild(g);
      return { cincin: cincin, c: c };
    });

    function slider(nama, label) {
      var inp = el("input", { type: "range", min: -3, max: 3, step: 0.5, value: s[nama], id: "lab-" + nama });
      var out = el("output", { "for": "lab-" + nama });
      inp.addEventListener("input", function () { s[nama] = parseFloat(inp.value); s.geser++; gambar(); });
      var lab = el("label", { "for": "lab-" + nama });
      lab.innerHTML = label;
      return { baris: el("div", { "class": "lab-slider" }, [lab, inp, out]), inp: inp, out: out };
    }
    var sl = { w1: slider("w1", "w<sub>1</sub>"), w2: slider("w2", "w<sub>2</sub>"), b: slider("b", "b") };

    var tabel = el("table", { "class": "lab-tabel" });
    tabel.innerHTML = "<thead><tr><th>x<sub>1</sub></th><th>x<sub>2</sub></th>" +
      "<th>w<sub>1</sub>x<sub>1</sub> + w<sub>2</sub>x<sub>2</sub> + b</th><th>y</th><th>target</th><th></th></tr></thead>";
    var tbody = el("tbody"); tabel.appendChild(tbody);
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var petunjuk = el("div", { "class": "catatan lab-petunjuk", hidden: "" });
    petunjuk.innerHTML = "<p>Sudah mencoba banyak bobot untuk XOR? Bukan karena kurang teliti. " +
      "<strong>Teorema 7.4</strong> membuktikan bahwa tidak ada bobot yang berhasil. " +
      "Coba tombol pencarian di bawah, lalu lanjutkan ke jaringan dua lapis.</p>";

    var tombolCari = el("button", { type: "button", "class": "tombol kedua" });
    var hasilCari = el("p", { "class": "lab-hasil", "aria-live": "polite" });
    tombolCari.addEventListener("click", cari);

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Pilih gerbang target:" }));
    akar.appendChild(tombolTarget);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Geser bobot dan bias sampai keempat baris cocok:" }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [plot, el("p", { "class": "lab-keterangan",
        teks: "Titik oranye: target 1. Titik berongga: target 0. Daerah teal: perseptron menjawab 1. Lingkaran merah: jawaban perseptron belum sama dengan target." })]),
      el("div", { "class": "lab-kanan" }, [sl.w1.baris, sl.w2.baris, sl.b.baris, tabel, status])
    ]));
    akar.appendChild(petunjuk);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "3. Biarkan komputer mencoba semua bobot pada kisi −3; −2,5; …; 3 (seperti Contoh 7.22):" }));
    akar.appendChild(el("div", {}, [tombolCari]));
    akar.appendChild(hasilCari);

    function gambar() {
      var y = keluaran(s.w1, s.w2, s.b), t = TARGET[s.target];
      ["w1", "w2", "b"].forEach(function (k) { sl[k].inp.value = s[k]; sl[k].out.textContent = angka(s[k]); });
      [].forEach.call(tombolTarget.children, function (bt) {
        bt.setAttribute("aria-pressed", bt.getAttribute("data-t") === s.target ? "true" : "false");
      });
      tombolCari.textContent = "Cari bobot " + s.target + " di 2.197 kombinasi";

      // Daerah z > 0: potong persegi tampilan dengan setengah bidang (Sutherland-Hodgman)
      var f = function (p) { return s.w1 * p[0] + s.w2 * p[1] + s.b; };
      var sudut = [[-0.5, -0.5], [1.5, -0.5], [1.5, 1.5], [-0.5, 1.5]], poli = [];
      for (var i = 0; i < 4; i++) {
        var a = sudut[i], c = sudut[(i + 1) % 4], fa = f(a), fc = f(c);
        if (fa > 0) poli.push(a);
        if ((fa > 0) !== (fc > 0)) {
          var r = fa / (fa - fc);
          poli.push([a[0] + r * (c[0] - a[0]), a[1] + r * (c[1] - a[1])]);
        }
      }
      daerah.setAttribute("points", poli.map(function (p) { return px(p[0]) + "," + py(p[1]); }).join(" "));

      if (s.w1 === 0 && s.w2 === 0) {
        garis.setAttribute("visibility", "hidden");
      } else {
        garis.setAttribute("visibility", "visible");
        var x1, y1, x2, y2;
        if (Math.abs(s.w2) >= Math.abs(s.w1)) {
          x1 = -1; x2 = 2; y1 = -(s.w1 * x1 + s.b) / s.w2; y2 = -(s.w1 * x2 + s.b) / s.w2;
        } else {
          y1 = -1; y2 = 2; x1 = -(s.w2 * y1 + s.b) / s.w1; x2 = -(s.w2 * y2 + s.b) / s.w1;
        }
        garis.setAttribute("x1", px(x1)); garis.setAttribute("y1", py(y1));
        garis.setAttribute("x2", px(x2)); garis.setAttribute("y2", py(y2));
      }

      var cocok = 0;
      tbody.innerHTML = "";
      MASUK.forEach(function (m, i) {
        var ok = y[i] === t[i]; if (ok) cocok++;
        titik[i].c.setAttribute("class", t[i] ? "titik satu" : "titik nol");
        titik[i].cincin.setAttribute("visibility", ok ? "hidden" : "visible");
        var tr = el("tr", { "class": ok ? "cocok" : "beda" });
        tr.innerHTML = "<td>" + m[0] + "</td><td>" + m[1] + "</td><td>" + angka(s.w1 * m[0] + s.w2 * m[1] + s.b) +
          "</td><td><strong>" + y[i] + "</strong></td><td>" + t[i] + "</td><td aria-label=\"" +
          (ok ? "cocok" : "belum cocok") + "\">" + (ok ? "✓" : "✗") + "</td>";
        tbody.appendChild(tr);
      });
      status.className = "lab-status" + (cocok === 4 ? " berhasil" : "");
      status.textContent = cocok === 4 ? "Berhasil! Perseptron ini menghitung " + s.target + "."
        : cocok + " dari 4 baris cocok dengan " + s.target + ".";
      if (s.target === "XOR" && s.geser >= 12) petunjuk.removeAttribute("hidden");
      else petunjuk.setAttribute("hidden", "");
    }

    function cari() {
      var nilai = [], t = TARGET[s.target], n = 0, terbaik = null;
      for (var k = -6; k <= 6; k++) nilai.push(k / 2);
      nilai.forEach(function (w1) { nilai.forEach(function (w2) { nilai.forEach(function (b) {
        if (sama(keluaran(w1, w2, b), t)) {
          n++;
          var ukuran = Math.abs(w1) + Math.abs(w2) + Math.abs(b);
          if (!terbaik || ukuran < terbaik[3]) terbaik = [w1, w2, b, ukuran];
        }
      }); }); });
      hasilCari.innerHTML = "";
      if (n && s.target === "NOR") {      // bobot NOR = Latihan 7.6.5 no. 1: jangan diberikan
        hasilCari.textContent = "NOR: " + n + " kombinasi bobot cocok dari 2.197. Contohnya tidak ditampilkan, " +
          "karena mencari bobot NOR adalah Latihan 7.6.5 nomor 1. Coba temukan sendiri dengan slider.";
      } else if (n) {
        hasilCari.appendChild(document.createTextNode(s.target + ": " + n + " kombinasi bobot cocok dari 2.197. Contoh: w₁ = " +
          angka(terbaik[0]) + ", w₂ = " + angka(terbaik[1]) + ", b = " + angka(terbaik[2]) + ". "));
        var pakai = el("button", { type: "button", "class": "tautan", teks: "Pakai bobot ini" });
        pakai.addEventListener("click", function () { s.w1 = terbaik[0]; s.w2 = terbaik[1]; s.b = terbaik[2]; gambar(); });
        hasilCari.appendChild(pakai);
      } else {
        hasilCari.innerHTML = "<strong>" + s.target + ": 0 kombinasi cocok dari 2.197.</strong> " +
          "Pencarian ini hanya mencoba kisi tersebut. Yang menjamin bobot lain di luar kisi juga gagal adalah " +
          "Teorema 7.4: titik (0, 1) dan (1, 0) bersilangan dengan (0, 0) dan (1, 1), sehingga tidak ada satu garis yang memisahkannya.";
      }
    }
    gambar();
  }

  /* ---------------- Lab 2: jaringan dua lapis ---------------- */
  var GERBANG = { OR: [2, 2, -1], AND: [2, 2, -3], NAND: [-2, -2, 3], NOR: [-2, -2, 1] };
  function hitung(g, a, b) { var w = GERBANG[g]; return w[0] * a + w[1] * b + w[2] > 0 ? 1 : 0; }

  function labDuaLapis(akar) {
    var s = { x1: 0, x2: 1, h1: "OR", h2: "OR", y: "AND" };
    var POS = { x1: [40, 60], x2: [40, 180], h1: [170, 60], h2: [170, 180], y: [300, 120] };
    var SISI = [["x1", "h1"], ["x2", "h1"], ["x1", "h2"], ["x2", "h2"], ["h1", "y"], ["h2", "y"]];

    var svg = sv("svg", { viewBox: "0 0 340 240", "class": "lab-jaringan", role: "img",
      "aria-label": "Jaringan dua lapis: masukan x1, x2; neuron tersembunyi h1, h2; keluaran y" });
    var garis = SISI.map(function (p) {
      var l = sv("line", { x1: POS[p[0]][0], y1: POS[p[0]][1], x2: POS[p[1]][0], y2: POS[p[1]][1] });
      svg.appendChild(l); return l;
    });
    var simpul = {};
    Object.keys(POS).forEach(function (k) {
      var g = sv("g", { "class": "simpul" + (k[0] === "x" ? " masukan" : "") });
      var c = sv("circle", { cx: POS[k][0], cy: POS[k][1], r: 24 });
      var t = sv("text", { x: POS[k][0], y: POS[k][1] + 6, "text-anchor": "middle", "class": "nilai" });
      var n = sv("text", { x: POS[k][0], y: POS[k][1] - 32, "text-anchor": "middle", "class": "nama" });
      n.textContent = { x1: "x₁", x2: "x₂", h1: "h₁", h2: "h₂", y: "y" }[k];
      g.appendChild(c); g.appendChild(t); g.appendChild(n); svg.appendChild(g);
      if (k[0] === "x") {
        g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
        g.setAttribute("aria-label", "Ganti nilai " + k);
        var ganti = function () { s[k] = 1 - s[k]; gambar(); };
        g.addEventListener("click", ganti);
        g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ganti(); } });
      }
      simpul[k] = { c: c, t: t };
    });

    function pilihan(k, label) {
      var sel = el("select", { id: "lab2-" + k });
      Object.keys(GERBANG).forEach(function (g) { sel.appendChild(el("option", { value: g, teks: g })); });
      sel.addEventListener("change", function () { s[k] = sel.value; gambar(); });
      var bobot = el("span", { "class": "bobot" });
      var lab = el("label", { "for": "lab2-" + k }); lab.innerHTML = label;
      return { kotak: el("div", { "class": "lab-neuron" }, [lab, sel, bobot]), sel: sel, bobot: bobot };
    }
    var p = { h1: pilihan("h1", "Neuron h<sub>1</sub>"), h2: pilihan("h2", "Neuron h<sub>2</sub>"), y: pilihan("y", "Neuron keluaran y") };

    var tabel = el("table", { "class": "lab-tabel" });
    tabel.innerHTML = "<thead><tr><th>x<sub>1</sub></th><th>x<sub>2</sub></th><th>h<sub>1</sub></th>" +
      "<th>h<sub>2</sub></th><th>y</th><th>XOR</th><th></th></tr></thead>";
    var tbody = el("tbody"); tabel.appendChild(tbody);
    var status = el("p", { "class": "lab-status", "aria-live": "polite" });
    var tombolBuku = el("button", { type: "button", "class": "tombol kedua", teks: "Tunjukkan susunan di buku" });
    tombolBuku.addEventListener("click", function () { s.h1 = "OR"; s.h2 = "NAND"; s.y = "AND"; gambar(); });

    akar.appendChild(el("p", { "class": "lab-langkah",
      teks: "Pilih gerbang untuk setiap neuron sampai kolom y sama dengan XOR. Ketuk x₁ atau x₂ di gambar untuk mengganti masukan." }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [svg]),
      el("div", { "class": "lab-kanan" }, [p.h1.kotak, p.h2.kotak, p.y.kotak, tabel, status])
    ]));
    akar.appendChild(el("div", {}, [tombolBuku]));

    function gambar() {
      ["h1", "h2", "y"].forEach(function (k) {
        p[k].sel.value = s[k];
        var w = GERBANG[s[k]];
        p[k].bobot.textContent = s[k] === "NOR" ? "w dan b: cari sendiri (Latihan 7.6.5 nomor 1)"
          : "w = " + angka(w[0]) + "; " + angka(w[1]) + "   b = " + angka(w[2]);
      });
      var v = { x1: s.x1, x2: s.x2 };
      v.h1 = hitung(s.h1, v.x1, v.x2); v.h2 = hitung(s.h2, v.x1, v.x2); v.y = hitung(s.y, v.h1, v.h2);
      Object.keys(simpul).forEach(function (k) {
        simpul[k].t.textContent = v[k];
        simpul[k].c.setAttribute("class", v[k] ? "nyala" : "");
      });
      SISI.forEach(function (sisi, i) { garis[i].setAttribute("class", v[sisi[0]] ? "aktif" : ""); });

      var cocok = 0;
      tbody.innerHTML = "";
      MASUK.forEach(function (m, i) {
        var h1 = hitung(s.h1, m[0], m[1]), h2 = hitung(s.h2, m[0], m[1]), y = hitung(s.y, h1, h2);
        var ok = y === TARGET.XOR[i]; if (ok) cocok++;
        var kini = m[0] === s.x1 && m[1] === s.x2;
        var tr = el("tr", { "class": (ok ? "cocok" : "beda") + (kini ? " kini" : "") });
        tr.innerHTML = "<td>" + m[0] + "</td><td>" + m[1] + "</td><td>" + h1 + "</td><td>" + h2 +
          "</td><td><strong>" + y + "</strong></td><td>" + TARGET.XOR[i] + "</td><td>" + (ok ? "✓" : "✗") + "</td>";
        tbody.appendChild(tr);
      });
      var buku = s.h1 === "OR" && s.h2 === "NAND" && s.y === "AND";
      status.className = "lab-status" + (cocok === 4 ? " berhasil" : "");
      status.textContent = cocok < 4 ? cocok + " dari 4 baris cocok dengan XOR."
        : buku ? "Berhasil! Ini susunan di buku: XOR = AND(OR, NAND), tiga perseptron dalam dua lapis."
          : "Berhasil! Ini susunan lain yang juga menghitung XOR. Periksa dengan aljabar Boolean mengapa susunan ini benar.";
    }
    gambar();
  }

  function mulai() {
    document.querySelectorAll('[data-lab="perseptron"]').forEach(function (a) { a.innerHTML = ""; labPerseptron(a); });
    document.querySelectorAll('[data-lab="dua-lapis"]').forEach(function (a) { a.innerHTML = ""; labDuaLapis(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
