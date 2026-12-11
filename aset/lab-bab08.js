/* Lab Bab 8: menelusuri graf langkah demi langkah (Subbab 8.5 dan 8.8.2).
   Graf Gambar 8.4 (Contoh 8.11, tak berbobot) dan Gambar 8.16 (Contoh 8.13,
   berbobot). BFS dan DFS mengunjungi tetangga menurut urutan nama, seperti
   buku; Dijkstra memilih simpul belum selesai dengan jarak terkecil. */
(function () {
  "use strict";

  var GRAF = {
    g84: {
      nama: "Gambar 8.4", berbobot: false, viewBox: "0 0 710 410", r: 38,
      simpul: { 1: [60, 138], 2: [232, 258], 3: [95, 352], 4: [490, 258], 5: [508, 92], 6: [650, 92], 7: [250, 62] },
      sisi: [[1, 2], [1, 7], [2, 3], [2, 4], [4, 5], [5, 6], [5, 7]]
    },
    g816: {
      nama: "Gambar 8.16", berbobot: true, viewBox: "0 0 1000 790", r: 46,
      simpul: { A: [912, 510], B: [718, 612], C: [505, 295], D: [285, 512], E: [367, 70], F: [70, 715] },
      sisi: [["A", "B", 5], ["A", "C", 1], ["B", "C", 2], ["B", "D", 1],
             ["C", "D", 4], ["C", "E", 8], ["D", "E", 3], ["D", "F", 6]]
    }
  };

  /* ---------- Bagian murni (diuji dengan node) ---------- */
  function siapkan(g) {
    var adj = {};
    Object.keys(g.simpul).forEach(function (v) { adj[v] = []; });
    g.sisi.forEach(function (s) {
      var w = s.length > 2 ? s[2] : 1;
      adj[s[0]].push([String(s[1]), w]); adj[s[1]].push([String(s[0]), w]);
    });
    Object.keys(adj).forEach(function (v) {
      adj[v].sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    });
    g.adj = adj;
    g.urutSimpul = Object.keys(g.simpul).sort();
    return g;
  }
  Object.keys(GRAF).forEach(function (k) { siapkan(GRAF[k]); });

  function label(g, v) { return g.berbobot ? v : "v" + v; }
  function daftar(g, vs) { return vs.map(function (v) { return label(g, v); }).join(", "); }

  function bobot(g, u, v) {
    for (var i = 0; i < g.adj[u].length; i++) if (g.adj[u][i][0] === v) return g.adj[u][i][1];
    return Infinity;
  }

  function foto(st, aktif, pesan) {
    return { urut: st.urut.slice(), menunggu: st.menunggu.slice(), selesai: st.selesai.slice(),
      induk: Object.assign({}, st.induk), jarak: st.jarak ? Object.assign({}, st.jarak) : null,
      baris: st.baris ? st.baris.slice() : null, aktif: aktif, pesan: pesan };
  }

  function langkahBFS(g, s) {
    var st = { urut: [s], menunggu: [s], selesai: [], induk: {} }, fr = [];
    fr.push(foto(st, null, "Mulai dari " + label(g, s) + ": tandai sudah dikunjungi, lalu masukkan ke antrean."));
    while (st.menunggu.length) {
      var u = st.menunggu.shift(), baru = [];
      g.adj[u].forEach(function (p) {
        var v = p[0];
        if (st.urut.indexOf(v) < 0) { st.urut.push(v); st.menunggu.push(v); st.induk[v] = u; baru.push(v); }
      });
      st.selesai.push(u);
      fr.push(foto(st, u, "Ambil " + label(g, u) + " dari DEPAN antrean. " + (baru.length
        ? "Tetangga yang belum dikunjungi: " + daftar(g, baru) + ". Masukkan ke BELAKANG antrean."
        : "Tidak ada tetangga baru.")));
    }
    fr.push(foto(st, null, "Antrean kosong: penelusuran selesai. Urutan BFS: " + daftar(g, st.urut) + "."));
    return fr;
  }

  function langkahDFS(g, s) {
    var st = { urut: [], menunggu: [], selesai: [], induk: {} }, fr = [];
    function kunjungi(u, dari) {
      st.urut.push(u); st.menunggu.push(u);
      fr.push(foto(st, u, dari === null ? "Mulai dari " + label(g, u) + "."
        : "Masuk ke " + label(g, u) + ", tetangga pertama " + label(g, dari) + " yang belum dikunjungi."));
      g.adj[u].forEach(function (p) {
        var v = p[0];
        if (st.urut.indexOf(v) < 0) { st.induk[v] = u; kunjungi(v, u); }
      });
      st.menunggu.pop(); st.selesai.push(u);
      var atas = st.menunggu[st.menunggu.length - 1];
      fr.push(foto(st, atas === undefined ? null : atas, atas === undefined
        ? "Semua tetangga " + label(g, u) + " sudah dikunjungi dan tidak ada tempat mundur: selesai. Urutan DFS: " + daftar(g, st.urut) + "."
        : label(g, u) + " buntu (semua tetangganya sudah dikunjungi). Mundur ke " + label(g, atas) + "."));
    }
    kunjungi(s, null);
    return fr;
  }

  function angka(x) { return x === Infinity ? "∞" : String(x); }

  function langkahDijkstra(g, s) {
    var st = { urut: [], menunggu: [], selesai: [], induk: {}, jarak: {}, baris: [] }, fr = [];
    g.urutSimpul.forEach(function (v) { st.jarak[v] = Infinity; });
    st.jarak[s] = 0;
    st.menunggu = [s];
    fr.push(foto(st, null, "Beri " + s + " jarak 0 dan simpul lain jarak ∞. Belum ada simpul yang selesai."));
    for (;;) {
      var u = null;
      g.urutSimpul.forEach(function (v) {
        if (st.selesai.indexOf(v) < 0 && st.jarak[v] < Infinity && (u === null || st.jarak[v] < st.jarak[u])) u = v;
      });
      if (u === null) break;
      var sebelum = st.selesai.slice();
      st.selesai.push(u); st.urut.push(u);
      var ubah = [];
      g.adj[u].forEach(function (p) {
        var v = p[0], baru = st.jarak[u] + p[1];
        if (st.selesai.indexOf(v) < 0 && baru < st.jarak[v]) {
          ubah.push(v + ": " + angka(st.jarak[v]) + " → " + st.jarak[u] + " + " + p[1] + " = " + baru);
          st.jarak[v] = baru; st.induk[v] = u;
        }
      });
      st.menunggu = g.urutSimpul.filter(function (v) { return st.selesai.indexOf(v) < 0 && st.jarak[v] < Infinity; });
      // Baris tabel seperti Tabel 8.1: simpul yang selesai di langkah sebelumnya dikosongkan
      var isi = {};
      g.urutSimpul.forEach(function (v) {
        isi[v] = sebelum.indexOf(v) >= 0 ? "" : angka(st.jarak[v]) + (v === u ? "*" : "");
      });
      st.baris.push({ pilih: u, isi: isi });
      fr.push(foto(st, u, "Pilih " + u + ": jarak terkecil di antara simpul yang belum selesai (" + st.jarak[u] +
        "). Jarak ini sudah pasti terpendek. " + (ubah.length ? "Perbarui tetangga: " + ubah.join("; ") + "."
          : "Tidak ada jarak tetangga yang turun.")));
    }
    fr.push(foto(st, null, "Semua simpul selesai. Untuk menyusun lintasan, telusuri catatan “dicapai melalui” mundur dari tujuan."));
    return fr;
  }

  function jalur(induk, s, t) {
    var p = [t];
    while (p[0] !== s) { if (!(p[0] in induk)) return null; p.unshift(induk[p[0]]); }
    return p;
  }
  function panjang(g, p) {
    var t = 0;
    for (var i = 1; i < p.length; i++) t += bobot(g, p[i - 1], p[i]);
    return t;
  }

  var ALGO = { BFS: langkahBFS, DFS: langkahDFS, Dijkstra: langkahDijkstra };

  if (typeof module === "object" && module.exports) {
    module.exports = { GRAF: GRAF, langkahBFS: langkahBFS, langkahDFS: langkahDFS,
      langkahDijkstra: langkahDijkstra, jalur: jalur, panjang: panjang };
  }
  if (typeof document === "undefined") return;

  /* ---------- Tampilan ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, atr, anak) {
    var d = document.createElement(tag);
    for (var k in atr || {}) { if (k === "teks") d.textContent = atr[k]; else d.setAttribute(k, atr[k]); }
    (anak || []).forEach(function (a) { d.appendChild(a); });
    return d;
  }
  function sv(tag, atr) {
    var d = document.createElementNS(NS, tag);
    for (var k in atr || {}) d.setAttribute(k, atr[k]);
    return d;
  }

  function gaya() {
    if (document.getElementById("gaya-b8")) return;
    var s = document.createElement("style");
    s.id = "gaya-b8";
    s.textContent =
      ".b8-graf{width:100%;max-width:420px;height:auto;display:block;margin:0 auto}" +
      ".b8-graf line{stroke:#CFC3B2;stroke-width:5}" +
      ".b8-graf line.pohon{stroke:var(--oranye);stroke-width:9}" +
      ".b8-graf line.jalur{stroke:var(--teal);stroke-width:11}" +
      ".b8-graf .bobot circle{fill:#fff;stroke:none}" +
      ".b8-graf .bobot text{font-size:34px;font-weight:700;fill:var(--teal-2,#3F6E6F)}" +
      ".b8-graf .simpul circle{fill:#fff;stroke:#9AA6A4;stroke-width:5}" +
      ".b8-graf .simpul text{font-size:38px;font-weight:800;fill:var(--teal)}" +
      ".b8-graf .simpul.tunggu circle{stroke:var(--oranye);stroke-width:7}" +
      ".b8-graf .simpul.selesai circle{fill:var(--teal);stroke:var(--teal)}" +
      ".b8-graf .simpul.selesai text{fill:#fff}" +
      ".b8-graf .simpul.aktif circle{fill:var(--oranye);stroke:#B85F00}" +
      ".b8-graf .simpul.aktif text{fill:#fff}" +
      ".b8-graf .jarak{font-size:30px;font-weight:800;fill:var(--oranye)}" +
      ".b8-legenda{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:.8rem;color:var(--abu);margin:8px 0 0;padding:0;list-style:none}" +
      ".b8-legenda i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:5px;vertical-align:-1px;border:2px solid #9AA6A4;background:#fff}" +
      ".b8-legenda .tunggu i{border-color:var(--oranye)}" +
      ".b8-legenda .aktif i{background:var(--oranye);border-color:#B85F00}" +
      ".b8-legenda .selesai i{background:var(--teal);border-color:var(--teal)}" +
      ".b8-baris{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 6px}" +
      ".b8-baris label{font-weight:700;color:var(--teal)}" +
      ".b8-baris select{font:inherit;font-weight:700;color:var(--teal);border:1.5px solid var(--teal);border-radius:8px;padding:3px 8px;background:#fff}" +
      ".b8-tombol{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}" +
      ".b8-tombol .tombol{margin:0}" +
      ".b8-pesan{background:#FFF1DE;border-left:4px solid var(--oranye);border-radius:0 10px 10px 0;padding:8px 12px;margin:8px 0;min-height:3em}" +
      ".b8-info{margin:6px 0;font-size:.95rem}" +
      ".b8-info strong{color:var(--teal)}" +
      ".b8-chip{display:inline-block;font-weight:700;border-radius:99px;padding:1px 10px;margin:2px 3px 2px 0;background:#fff;border:1.5px solid var(--garis)}" +
      ".b8-chip.antre{border-color:var(--oranye)}" +
      ".b8-gulir{overflow-x:auto}" +
      ".b8-gulir .lab-tabel td.pilih{font-weight:800;color:var(--oranye)}" +
      ".b8-banding{margin-top:6px}" +
      "@media (max-width:719px){.b8-tombol .tombol{flex:1 1 140px;text-align:center}}";
    document.head.appendChild(s);
  }

  function labTelusur(akar) {
    gaya();
    var s = { graf: "g816", algo: "BFS", awal: "A", i: 0, fr: null };

    function pill(isi, kunci, nilai, saatKlik) {
      var bt = el("button", { type: "button", "data-n": nilai, teks: isi });
      bt.addEventListener("click", function () { if (!bt.disabled) { s[kunci] = nilai; saatKlik(); } });
      return bt;
    }
    var pilihGraf = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Pilih graf" });
    [["Gambar 8.16 (berbobot)", "g816"], ["Gambar 8.4", "g84"]].forEach(function (p) {
      pilihGraf.appendChild(pill(p[0], "graf", p[1], function () {
        var g = GRAF[s.graf];
        if (!g.berbobot && s.algo === "Dijkstra") s.algo = "BFS";
        s.awal = g.urutSimpul[0];
        bangunGraf(); mulai();
      }));
    });
    var pilihAlgo = el("div", { "class": "lab-pilih", role: "group", "aria-label": "Pilih algoritma" });
    ["BFS", "DFS", "Dijkstra"].forEach(function (a) { pilihAlgo.appendChild(pill(a, "algo", a, mulai)); });

    var selAwal = el("select", { id: "b8-awal" });
    selAwal.addEventListener("change", function () { s.awal = selAwal.value; mulai(); });
    var barisAwal = el("div", { "class": "b8-baris" }, [el("label", { "for": "b8-awal", teks: "Simpul awal" }), selAwal]);

    var svg = sv("svg", { "class": "b8-graf", role: "img" });
    var legenda = el("ul", { "class": "b8-legenda" });
    legenda.innerHTML = "<li><i></i>belum ditemukan</li><li class=\"tunggu\"><i></i>menunggu</li>" +
      "<li class=\"aktif\"><i></i>sedang diproses</li><li class=\"selesai\"><i></i>selesai</li>";

    var pesan = el("p", { "class": "b8-pesan", "aria-live": "polite" });
    var info = el("div");
    var tLangkah = el("button", { type: "button", "class": "tombol" });
    var tSemua = el("button", { type: "button", "class": "tombol kedua", teks: "Jalankan sampai selesai" });
    var tUlang = el("button", { type: "button", "class": "tombol kedua", teks: "Ulang" });
    tLangkah.addEventListener("click", function () { if (s.i < s.fr.length - 1) { s.i++; gambar(); } });
    tSemua.addEventListener("click", function () { s.i = s.fr.length - 1; gambar(); });
    tUlang.addEventListener("click", function () { s.i = 0; gambar(); });

    // Perbandingan lintasan (hanya graf berbobot)
    var selTuju = el("select", { id: "b8-tuju" });
    var tBanding = el("button", { type: "button", "class": "tombol kedua", teks: "Bandingkan lintasan" });
    var hasilBanding = el("div", { "class": "lab-hasil", "aria-live": "polite" });
    var kotakBanding = el("div", { "class": "b8-banding" }, [
      el("p", { "class": "lab-langkah", teks: "3. Bandingkan lintasan yang ditemukan ketiga algoritma:" }),
      el("div", { "class": "b8-baris" }, [el("label", { "for": "b8-tuju", teks: "Tujuan" }), selTuju, tBanding]),
      hasilBanding]);
    selTuju.addEventListener("change", function () { hasilBanding.innerHTML = ""; });
    tBanding.addEventListener("click", banding);

    akar.appendChild(el("p", { "class": "lab-langkah", teks: "1. Pilih graf, algoritma, dan simpul awal:" }));
    akar.appendChild(pilihGraf);
    akar.appendChild(el("div", { style: "height:8px" }));
    akar.appendChild(pilihAlgo);
    akar.appendChild(el("div", { style: "height:8px" }));
    akar.appendChild(barisAwal);
    akar.appendChild(el("p", { "class": "lab-langkah", teks: "2. Jalankan langkah demi langkah:" }));
    akar.appendChild(el("div", { "class": "lab-grid" }, [
      el("div", { "class": "lab-kiri" }, [svg, legenda]),
      el("div", { "class": "lab-kanan" }, [pesan, el("div", { "class": "b8-tombol" }, [tLangkah, tSemua, tUlang]), info])
    ]));
    akar.appendChild(kotakBanding);

    var gSimpul = {}, gSisi = [], gJarak = {};
    function bangunGraf() {
      var g = GRAF[s.graf];
      svg.setAttribute("viewBox", g.viewBox);
      svg.setAttribute("aria-label", "Graf " + g.nama + (g.berbobot ? " berbobot" : ""));
      svg.innerHTML = ""; gSimpul = {}; gSisi = []; gJarak = {};
      g.sisi.forEach(function (sisi) {
        var a = g.simpul[sisi[0]], b = g.simpul[sisi[1]];
        var l = sv("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
        svg.appendChild(l); gSisi.push({ u: String(sisi[0]), v: String(sisi[1]), l: l });
      });
      if (g.berbobot) g.sisi.forEach(function (sisi) {
        var a = g.simpul[sisi[0]], b = g.simpul[sisi[1]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        var gb = sv("g", { "class": "bobot" });
        gb.appendChild(sv("circle", { cx: x, cy: y, r: 24 }));
        var t = sv("text", { x: x, y: y + 12, "text-anchor": "middle" }); t.textContent = sisi[2];
        gb.appendChild(t); svg.appendChild(gb);
      });
      Object.keys(g.simpul).forEach(function (v) {
        var p = g.simpul[v], gr = sv("g", { "class": "simpul" });
        gr.appendChild(sv("circle", { cx: p[0], cy: p[1], r: g.r }));
        var t = sv("text", { x: p[0], y: p[1] + 13, "text-anchor": "middle" });
        if (g.berbobot) t.textContent = v;
        else { t.textContent = "v"; var sub = sv("tspan", { "font-size": "26", dy: "8" }); sub.textContent = v; t.appendChild(sub); }
        gr.appendChild(t); svg.appendChild(gr); gSimpul[v] = gr;
        if (g.berbobot) {
          var j = sv("text", { x: p[0], y: p[1] - g.r - 12, "text-anchor": "middle", "class": "jarak" });
          svg.appendChild(j); gJarak[v] = j;
        }
      });
      selAwal.innerHTML = "";
      g.urutSimpul.forEach(function (v) { selAwal.appendChild(el("option", { value: v, teks: label(g, v) })); });
      selTuju.innerHTML = "";
      g.urutSimpul.forEach(function (v) { selTuju.appendChild(el("option", { value: v, teks: label(g, v) })); });
      selTuju.value = g.berbobot ? "F" : g.urutSimpul[g.urutSimpul.length - 1];
      kotakBanding.hidden = !g.berbobot;
      hasilBanding.innerHTML = "";
    }

    function mulai() {
      var g = GRAF[s.graf];
      s.fr = ALGO[s.algo](g, s.awal);
      s.i = 0;
      gambar();
    }

    function gambar() {
      var g = GRAF[s.graf], f = s.fr[s.i], akhir = s.i === s.fr.length - 1;
      [].forEach.call(pilihGraf.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-n") === s.graf ? "true" : "false"); });
      [].forEach.call(pilihAlgo.children, function (b) {
        var n = b.getAttribute("data-n");
        b.disabled = n === "Dijkstra" && !g.berbobot;
        b.title = b.disabled ? "Dijkstra memerlukan graf berbobot" : "";
        b.setAttribute("aria-pressed", n === s.algo ? "true" : "false");
      });
      selAwal.value = s.awal;

      Object.keys(gSimpul).forEach(function (v) {
        var k = "simpul";
        if (v === f.aktif) k += " aktif";
        else if (f.selesai.indexOf(v) >= 0) k += " selesai";
        else if (f.menunggu.indexOf(v) >= 0 || f.urut.indexOf(v) >= 0) k += " tunggu";
        gSimpul[v].setAttribute("class", k);
        if (gJarak[v]) gJarak[v].textContent = f.jarak ? angka(f.jarak[v]) : "";
      });
      gSisi.forEach(function (e) {
        var pohon = f.induk[e.v] === e.u || f.induk[e.u] === e.v;
        e.l.setAttribute("class", pohon ? "pohon" : "");
      });

      pesan.textContent = "Langkah " + s.i + " dari " + (s.fr.length - 1) + ". " + f.pesan;
      tLangkah.textContent = akhir ? "Selesai" : "Langkah berikutnya";
      tLangkah.disabled = akhir; tSemua.disabled = akhir;

      var html = "";
      if (s.algo === "Dijkstra") {
        html += "<p class=\"b8-info\"><strong>Urutan selesai:</strong> " + (f.urut.join(", ") || "-") + "</p>";
        if (f.baris.length) {
          html += "<div class=\"b8-gulir\"><table class=\"lab-tabel\"><thead><tr><th>No.</th><th>Pilih</th>" +
            g.urutSimpul.map(function (v) { return "<th>" + v + "</th>"; }).join("") + "</tr></thead><tbody>" +
            f.baris.map(function (b, i) {
              return "<tr><td>" + (i + 1) + "</td><td class=\"pilih\">" + b.pilih + "</td>" +
                g.urutSimpul.map(function (v) { return "<td>" + b.isi[v] + "</td>"; }).join("") + "</tr>";
            }).join("") + "</tbody></table></div>";
          html += "<p class=\"b8-info\" style=\"font-size:.82rem;color:var(--abu)\">Seperti Tabel 8.1: * menandai simpul yang dipilih; sel kosong berarti simpul itu sudah selesai.</p>";
        }
      } else {
        var nama = s.algo === "BFS" ? "Antrean (depan → belakang)" : "Tumpukan jalur (bawah → atas)";
        html += "<p class=\"b8-info\"><strong>Urutan kunjungan:</strong> " + (daftar(g, f.urut) || "-") + "</p>";
        html += "<p class=\"b8-info\"><strong>" + nama + ":</strong> " + (f.menunggu.length
          ? f.menunggu.map(function (v) { return "<span class=\"b8-chip antre\">" + label(g, v) + "</span>"; }).join("")
          : "kosong") + "</p>";
        html += "<p class=\"b8-info\" style=\"font-size:.82rem;color:var(--abu)\">Garis oranye: sisi yang dipakai untuk menemukan simpul baru.</p>";
      }
      info.innerHTML = html;
    }

    function banding() {
      var g = GRAF[s.graf], t = selTuju.value, a = s.awal;
      if (t === a) { hasilBanding.textContent = "Pilih tujuan yang berbeda dari simpul awal."; return; }
      var baris = ["BFS", "DFS", "Dijkstra"].map(function (n) {
        var fr = ALGO[n](g, a), p = jalur(fr[fr.length - 1].induk, a, t);
        return "<tr><td><strong>" + n + "</strong></td><td>" + p.join("–") + "</td><td>" + (p.length - 1) +
          "</td><td>" + panjang(g, p) + "</td></tr>";
      });
      hasilBanding.innerHTML = "<div class=\"b8-gulir\"><table class=\"lab-tabel\"><thead><tr><th>Algoritma</th><th>Lintasan " +
        a + " ke " + t + "</th><th>Banyak sisi</th><th>Panjang</th></tr></thead><tbody>" + baris.join("") +
        "</tbody></table></div><p>BFS memberi <strong>sisi paling sedikit</strong>, Dijkstra memberi <strong>bobot terkecil</strong>, " +
        "dan lintasan pertama DFS belum tentu terpendek (Subbab 8.8.2). Bandingkan dengan Uji AI 8.3.</p>";
    }

    bangunGraf();
    mulai();
  }

  function pasang() {
    document.querySelectorAll('[data-lab="b8-telusur"]').forEach(function (a) { a.innerHTML = ""; labTelusur(a); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang); else pasang();
})();
