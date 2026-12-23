"use strict";

/* ---------- Konstanta ---------- */

const SEKTOR = ["Ketahanan Pangan", "Kesehatan", "Pendidikan", "Ekonomi Keuangan", "Reformasi Birokrasi",
  "Politik, Hukum, dan Keamanan", "Energi, Sumber Daya dan Lingkungan", "Perumahan",
  "Transportasi Logistik dan Infrastruktur", "Seni, Budaya dan Ekonomi Kreatif", "Lainnya"];
const TEKNOLOGI = ["Generative AI (teks)", "Generative AI (gambar)", "Generative AI (suara)", "Generative AI (musik)",
  "Generative AI (video)", "Generative AI (chatbot)", "Generative AI (avatar)", "Generative AI (deepfake)", "Generative AI (gim)",
  "Recommender system", "Recommender system (profiling)", "Machine learning", "Machine learning (klasifikasi)",
  "Machine learning (kemiripan)", "Predictive analytics", "Computer vision", "Speech / NLP", "Pricing algorithm"];
const PERUBAHAN = [["arsitektur", "Arsitektur sistem"], ["data_latih", "Data latih"],
  ["tujuan_fungsi", "Tujuan atau fungsi"], ["parameter", "Parameter utama"]];
const KATEGORI_ETIKA = ["Inklusivitas", "Kemanusiaan", "Keamanan", "Aksesibilitas", "Transparansi",
  "Kredibilitas dan Akuntabilitas", "Pelindungan Data Pribadi", "Pembangunan dan Lingkungan", "Kekayaan Intelektual"];
const STATUS = { draft: "Draft", disampaikan: "Disampaikan", diverifikasi: "Diverifikasi", dikembalikan: "Dikembalikan", tervalidasi: "Tervalidasi", diekspor: "Diekspor" };
const STATUS_KET = { draft: "dalam penyusunan", disampaikan: "menunggu verifikasi", diverifikasi: "menunggu pengesahan atasan",
  dikembalikan: "perlu perbaikan", tervalidasi: "terverifikasi, siap diajukan ekspor", diekspor: "tersinkron ke Sistem Pemantauan Terpadu" };
const AJUAN = { diajukan: "Diajukan ke Atasan", dikembalikan: "Dikembalikan ke Operator", disetujui: "Disetujui, siap diekspor", diekspor: "Diekspor", dibatalkan: "Dibatalkan" };
const AJUAN_AKTIF = ["diajukan", "disetujui", "dikembalikan"];
const sah = (p) => p.status === "tervalidasi" || p.status === "diekspor";
const VERDICT = { sesuai: "Sesuai", klarifikasi: "Perlu klarifikasi", tidak_sesuai: "Tidak sesuai" };
const DIRJEN = { PRD: "Ditjen Pengawasan Ruang Digital (PRD) — pelaku sektor privat", TPD: "Ditjen Tata Kelola Pemerintahan Digital (TPD) — pelaku sektor publik" };
const PERNYATAAN = "Saya menyatakan bahwa data dan jawaban dalam penilaian mandiri ini benar, sesuai kondisi faktual sistem KA, dan dapat dipertanggungjawabkan.";
const BUKTI = { tipe: { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }, maksByte: 2 * 1048576, maksBerkas: 3 };
const PASSWORD_DEMO = "demo";

const TABS = {
  pelaku: [["sistem", "Sistem KA saya"], ["daftar", "Daftarkan sistem"], ["publik", "Daftar publik"]],
  operator: [["antrean", "Antrean verifikasi"], ["rekap", "Rekapitulasi"], ["ekspor", "Persetujuan Ekspor"], ["pertanyaan", "Pertanyaan Penilaian Mandiri"], ["pemantauan", "Pemantauan Terpadu"], ["publik", "Daftar publik"]],
  atasan: [["ekspor", "Persetujuan Ekspor"], ["rekap", "Rekapitulasi"], ["pemantauan", "Pemantauan Terpadu"], ["pertanyaan", "Pertanyaan Penilaian Mandiri"], ["pengaturan", "Pengaturan"], ["publik", "Daftar publik"]],
};

/* ---------- Utilitas ---------- */

const $ = (s) => document.querySelector(s);

// Membuat elemen tanpa innerHTML, sehingga data tidak pernah dibaca sebagai markup.
function h(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (["value", "checked", "disabled", "hidden", "selected"].includes(k)) n[k] = v;
    else n.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids.flat(Infinity)) {
    if (c === undefined || c === null || c === false) continue;
    n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return n;
}

const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const tgl = (s) => { if (!s) return "-"; const [y, m, d] = s.slice(0, 10).split("-").map(Number); return `${d} ${BLN[m - 1]} ${y}`; };
const tglJam = (s) => (s ? `${tgl(s)}, ${s.slice(11, 16)}` : "-");
const kini = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); };
const hariIni = () => kini().slice(0, 10);
const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const kb = (n) => (n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1) + " MB");
const slug = (s) => "s-" + String(s).toLowerCase().replace(/[\s_]+/g, "-");
const chip = (s, label) => h("span", { class: "chip " + slug(s) }, label || STATUS[s] || s);
const perubahanLabel = (ks) => (ks || []).map((k) => (PERUBAHAN.find((p) => p[0] === k) || [k, k])[1]).join(", ") || "-";

function tambahHariKerja(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  const step = n > 0 ? 1 : -1;
  let sisa = Math.abs(n);
  while (sisa) { d.setUTCDate(d.getUTCDate() + step); const w = d.getUTCDay(); if (w !== 0 && w !== 6) sisa--; }
  return d.toISOString().slice(0, 10);
}
function tambahBulan(iso, n) {
  const [y, m, dd] = iso.split("-").map(Number);
  const akhir = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(dd, akhir))).toISOString().slice(0, 10);
}
const selisih = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);

function hitungTenggat(p, set) {
  if (p.jenis === "awal") {
    if (p.praRpm) return set.rpmBerlaku ? tambahBulan(set.rpmBerlaku, 6) : null;
    return p.tglOperasi ? tambahHariKerja(p.tglOperasi, -5) : null;
  }
  return p.tglPerubahan ? tambahHariKerja(p.tglPerubahan, 10) : null;
}

function infoTenggat(p) {
  if (!p.deadline) return ["Tenggat belum dapat dihitung", ""];
  if (p.submittedAt) {
    const t = selisih(p.deadline, p.submittedAt.slice(0, 10));
    return t > 0 ? [`Disampaikan terlambat ${t} hari`, "tg-bad"] : ["Disampaikan tepat waktu", "tg-ok"];
  }
  const sisa = selisih(hariIni(), p.deadline);
  if (sisa < 0) return [`Terlambat ${-sisa} hari`, "tg-bad"];
  if (sisa <= 3) return [sisa ? `${sisa} hari lagi` : "Hari ini", "tg-warn"];
  return [`${sisa} hari lagi`, ""];
}
const tenggatEl = (p) => { const [t, k] = infoTenggat(p); return h("span", { class: k }, t); };

/* ---------- Penyimpanan (db bersama bila ada, selain itu lokal) ---------- */

const Store = {
  mode: "lokal", db: null, assets: null,

  async init() {
    const ambil = (nama) => {
      if (!window.claude || typeof window.claude.use !== "function") return Promise.resolve(null);
      return Promise.race([window.claude.use(nama).catch(() => null), new Promise((r) => setTimeout(() => r(null), 4000))]);
    };
    this.db = await ambil("db");
    this.assets = this.db ? await ambil("assets") : null;
    this.mode = this.db ? "bersama" : "lokal";
    if (!this.db) await seedLokal();
  },
  async list(col) {
    if (this.db) {
      const snap = await this.db.collection(col).get();
      // data() dari db bersama bisa beku (read-only); salin dalam agar aman diubah
      return snap.docs.map((d) => ({ ...JSON.parse(JSON.stringify(d.data())), id: d.id }));
    }
    const m = JSON.parse(localStorage.getItem("pm:" + col) || "{}");
    return Object.entries(m).map(([id, v]) => ({ ...v, id }));
  },
  async put(col, id, obj) {
    const { id: _x, ...body } = obj;
    if (this.db) { await this.db.doc(col + "/" + id).set(body); return; }
    const m = JSON.parse(localStorage.getItem("pm:" + col) || "{}");
    m[id] = body;
    localStorage.setItem("pm:" + col, JSON.stringify(m));
  },
  async hapus(col, id) {
    if (this.db) { await this.db.doc(col + "/" + id).delete(); return; }
    const m = JSON.parse(localStorage.getItem("pm:" + col) || "{}");
    delete m[id];
    localStorage.setItem("pm:" + col, JSON.stringify(m));
  },
  _idb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("pm-berkas", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("b");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  },
  async unggah(file) {
    if (this.assets) {
      const r = await this.assets.upload(file, { type: file.type });
      return { assetId: r.id, url: r.url };
    }
    try {
      const id = "lokal-" + idBaru();
      const db = await this._idb();
      await new Promise((res, rej) => {
        const t = db.transaction("b", "readwrite");
        t.objectStore("b").put(file, id);
        t.oncomplete = res;
        t.onerror = () => rej(t.error);
      });
      return { assetId: id, url: null };
    } catch (e) { return { assetId: null, url: null }; }
  },
  async ambilBerkas(lamp) {
    if (!lamp || !lamp.assetId) return null;
    try {
      if (!lamp.assetId.startsWith("lokal-")) { const r = await fetch("/_blob/" + lamp.assetId); return r.ok ? await r.blob() : null; }
      const db = await this._idb();
      return await new Promise((res) => {
        const q = db.transaction("b").objectStore("b").get(lamp.assetId);
        q.onsuccess = () => res(q.result || null);
        q.onerror = () => res(null);
      });
    } catch (e) { return null; }
  },
};

async function bacaSeed() {
  const r = await fetch("seed.json");
  if (!r.ok) throw new Error("Data contoh tidak dapat dimuat.");
  return r.json();
}

async function tulisSeed(seed, progres) {
  const semua = [
    ...seed.pertanyaan.map((x) => ["pertanyaan", x]),
    ...seed.sistem.map((x) => ["sistem", x]),
    ...seed.penilaian.map((x) => ["penilaian", x]),
    ...(seed.ajuan || []).map((x) => ["ajuan", x]),
    ["pengaturan", { id: "umum", ...seed.pengaturan }],
  ];
  let i = 0;
  for (const [col, x] of semua) {
    await Store.put(col, x.id, x);
    if (progres) progres(++i, semua.length);
  }
}

async function seedLokal() {
  if (localStorage.getItem("pm:seed1")) return;
  try { await tulisSeed(await bacaSeed()); localStorage.setItem("pm:seed1", "1"); } catch (e) { /* tampil kosong */ }
}

/* ---------- Data ---------- */

async function muat() {
  const [pert, sis, pen, set, ajuan] = await Promise.all([Store.list("pertanyaan"), Store.list("sistem"), Store.list("penilaian"), Store.list("pengaturan"), Store.list("ajuan")]);
  // Data lama: penilaian Tervalidasi yang sudah punya waktu sinkron dianggap sudah diekspor.
  for (const p of pen) {
    if (p.status === "diverifikasi") { p.status = "tervalidasi"; p.validatedAt = p.validatedAt || p.verifiedAt; } // data lama: tahap pengesahan atasan sudah dihapus
    if (p.status === "tervalidasi" && p.syncedAt) p.status = "diekspor";
  }
  pert.sort((a, b) => (b.dasar - a.dasar) || (a.urutan - b.urutan));
  pen.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const s = (set.find((x) => x.id === "umum") || {});
  ajuan.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  return { pert, sis, pen, ajuan, set: { rpmBerlaku: s.rpmBerlaku || "2026-07-01" } };
}

const dirjenDari = (tipe) => (tipe === "privat" ? "PRD" : "TPD");

function berlaku(q, p) {
  return q.aktif && (q.dirjen === "SEMUA" || q.dirjen === p.dirjen) && (q.risiko === "semua" || q.risiko === p.risiko) &&
    (q.jenis === "keduanya" || q.jenis === p.jenis) &&
    (!q.teknologi || (p.teknologi || "").toLowerCase().startsWith(q.teknologi.toLowerCase()));
}

// Menyesuaikan baris jawaban dengan pertanyaan yang berlaku. Dipakai hanya saat Draft.
function sinkronJawaban(p, pert) {
  const ok = new Set();
  for (const q of pert.filter((x) => berlaku(x, p))) {
    ok.add(q.id);
    if (!p.jawaban.some((j) => j.qid === q.id)) {
      p.jawaban.push({ qid: q.id, teks: q.teks, panduan: q.panduan, kategori: q.kategori, bukti: q.bukti, urutan: q.urutan,
        jawaban: "", lampiran: [], verdict: null, catatan: null });
    }
  }
  const dasar = new Set(pert.filter((x) => x.dasar).map((x) => x.id));
  p.jawaban = p.jawaban.filter((j) => ok.has(j.qid) || dasar.has(j.qid) || j.jawaban.trim() || (j.lampiran || []).length);
  p.jawaban.sort((a, b) => a.urutan - b.urutan);
}

function catat(p, oleh, aksi, detail = "") { p.riwayat.push({ at: kini(), oleh, aksi, detail }); }

function buatPenilaian(sis, jenis, data, pert, set, oleh, salinDari) {
  const p = {
    sistemId: sis.id, sistemNama: sis.nama, orgNama: sis.orgNama, tipe: sis.tipe, jenis, status: "draft", dirjen: dirjenDari(sis.tipe),
    risiko: sis.risiko, teknologi: sis.teknologi, sektor: sis.sektor, domisili: sis.domisili, pj: sis.pj, praRpm: !!sis.praRpm,
    tglOperasi: null, perubahan: [], uraian: "", tglPerubahan: null, deadline: null, pernyataan: false,
    catatanOperator: "", catatanAtasan: "", createdAt: kini(), updatedAt: kini(), submittedAt: null, verifiedAt: null,
    validatedAt: null, syncedAt: null, jawaban: [], riwayat: [], ...data,
  };
  if (salinDari) {
    for (const j of salinDari.jawaban) p.jawaban.push({ ...j, lampiran: [], verdict: null, catatan: null });
  }
  sinkronJawaban(p, pert);
  p.deadline = hitungTenggat(p, set);
  catat(p, oleh, "draft", `Penilaian ${jenis} dibuat`);
  return p;
}

/* ---------- Sesi dan state tampilan ---------- */

let sesi = null;
try { sesi = JSON.parse(sessionStorage.getItem("pm:sesi") || "null"); } catch (e) { sesi = null; }
let tab = "", pilihPen = null, pilihSis = null, pesan = null, filterStatus = null, staged = {};
let tahunRekap = new Date().getFullYear(), semRekap = "all";

const adalah = (peran) => sesi && sesi.peran === peran;
const notif = (teks, ok = true) => { pesan = { teks, ok }; };

/* ---------- Komponen ---------- */

const kepala = (judul, desc, kanan) => h("div", { class: "kepala" }, h("div", {}, h("h1", {}, judul), desc ? h("p", { class: "desc" }, desc) : null), kanan);
const kartu = (judul, ...isi) => h("section", { class: "kartu" }, judul ? h("h2", {}, judul) : null, ...isi);
const kembali = (teks, aksi) => h("button", { class: "kembali", onclick: aksi }, "← " + teks);
const bidang = (label, el, petunjuk, penuh) => h("div", { class: "bidang" + (penuh ? " penuh" : "") }, h("label", {}, label), el, petunjuk ? h("span", { class: "petunjuk" }, petunjuk) : null);
const kv = (pasangan) => h("dl", { class: "kv" }, pasangan.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v ?? "-")]));
const stat = (angka, label, merah) => h("div", { class: "stat" + (merah ? " merah" : "") }, h("b", {}, String(angka)), h("span", {}, label));
const timeline = (r = []) => h("ul", { class: "riwayat" }, r.length ? r.map((x) => h("li", {},
  h("span", { class: "waktu" }, tglJam(x.at) + " · " + x.oleh),
  h("strong", {}, STATUS[x.aksi] || (x.aksi === "sinkronisasi" ? "Sinkronisasi" : x.aksi)),
  x.detail ? h("span", { class: "detail" }, " — " + x.detail) : null)) : [h("li", {}, "Belum ada riwayat.")]);

function opsiSelect(items, nilai, id, kosong) {
  const s = h("select", { id }, kosong ? h("option", { value: "" }, kosong) : null,
    items.map((x) => { const [v, l] = Array.isArray(x) ? x : [x, x]; return h("option", { value: v, selected: v === nilai }, l); }));
  return s;
}

function tabelPen(list, onKlik, opsi = {}) {
  if (!list.length) return h("p", { class: "kosong-info" }, "Tidak ada data.");
  return h("div", { class: "tabel" }, h("table", {},
    h("thead", {}, h("tr", {}, h("th", {}, "Sistem / Penyelenggara"), h("th", {}, "Risiko"), h("th", {}, "Jenis"),
      h("th", {}, "Disampaikan"), h("th", {}, "Tenggat"), h("th", {}, "Status"))),
    h("tbody", {}, list.map((p) => h("tr", { class: "klik", onclick: () => onKlik(p) },
      h("td", {}, h("div", { class: "judul" }, p.sistemNama), h("div", { class: "sub" }, p.orgNama + (opsi.dirjen ? " · " + p.dirjen : ""))),
      h("td", {}, chip(p.risiko)), h("td", {}, chip(p.jenis, p.jenis === "awal" ? "Awal" : "Ulang #" + (p.nomor - 1))),
      h("td", { class: "nw" }, tgl(p.submittedAt)),
      h("td", { class: "nw" }, tgl(p.deadline), h("div", { class: "sub" }, tenggatEl(p))),
      h("td", {}, chip(p.status), h("div", { class: "sub" }, STATUS_KET[p.status])))))));
}

const pilBar = (opsi, aktif, hitung, onPilih) => h("div", { class: "pils" }, opsi.map(([k, l]) => h("button", {
  class: "pil" + (aktif === k ? " aktif" : "") + (hitung(k) === 0 ? " kosong" : ""), onclick: () => onPilih(k),
}, l, h("span", { class: "n" }, String(hitung(k))))));

function kartuSeed(pert) {
  if (pert.length) return null;
  const info = h("span", { class: "petunjuk" });
  const tombol = h("button", { class: "tombol", onclick: async () => {
    tombol.disabled = true;
    try {
      await tulisSeed(await bacaSeed(), (i, n) => { info.textContent = `Menulis ${i} dari ${n} data…`; });
      notif("Data contoh dimuat.");
      render();
    } catch (e) { info.textContent = "Gagal: " + (e.message || e.code || "tidak diketahui"); tombol.disabled = false; }
  } }, "Muat data contoh (dummy)");
  return h("section", { class: "kartu kosong-kartu" }, h("h2", {}, "Belum ada data"),
    h("p", { class: "desc" }, "Basis data bersama masih kosong. Muat data contoh (20 sistem dari lembar Excel, ditambah 2 sistem sektor publik) untuk mencoba alur."),
    tombol, h("div", {}, info));
}

/* ---------- Berkas bukti ---------- */

function cekBerkas(f) {
  if (!BUKTI.tipe[f.type]) return `${f.name}: hanya gambar PNG, JPG, atau WebP.`;
  if (f.size > BUKTI.maksByte) return `${f.name}: ukuran melebihi ${BUKTI.maksByte / 1048576} MB.`;
  return null;
}

function thumb(lamp, onHapus) {
  const img = h("img", { alt: lamp.nama });
  if (lamp.url) img.src = lamp.url;
  else Store.ambilBerkas(lamp).then((b) => { if (b) img.src = URL.createObjectURL(b); });
  return h("div", { class: "thumb" }, img, h("div", {}, lamp.nama.slice(0, 18) + " · " + kb(lamp.ukuran || 0)),
    onHapus ? h("button", { class: "tautan-aksi hapus", onclick: onHapus }, "Hapus") : null);
}

/* ---------- Login dan kerangka ---------- */

async function viewLogin() {
  $("#app").classList.add("masuk");
  $("#main").replaceChildren(h("div", { class: "kartu masuk-kartu" }, h("p", { class: "desc" }, "Memuat…")));
  let sis = [];
  try { sis = await Store.list("sistem"); } catch (e) { sis = []; }
  const orgs = new Map();
  for (const s of sis) if (!orgs.has(s.orgNama)) orgs.set(s.orgNama, { tipe: s.tipe, pj: s.pj });
  let peran = null;
  const daftarOrg = [...orgs.keys()].sort();
  const pw = h("input", { type: "password", id: "pw", autocomplete: "off" });
  const galat = h("div", { class: "galat" });
  const selOrg = h("select", { id: "org" }, daftarOrg.map((o) => h("option", { value: o }, o)), h("option", { value: "__baru" }, "Penyelenggara baru…"));
  const namaBaru = h("input", { type: "text", id: "orgbaru", placeholder: "Nama penyelenggara" });
  const tipeBaru = opsiSelect([["privat", "Sektor privat (Ditjen PRD)"], ["publik", "Sektor publik (Ditjen TPD)"]], "privat", "tipebaru");
  const selDj = opsiSelect([["PRD", DIRJEN.PRD], ["TPD", DIRJEN.TPD]], "PRD", "dj");
  const blokOrg = h("div", { class: "bidang", hidden: true }, h("label", { for: "org" }, "Penyelenggara"), selOrg);
  const blokBaru = h("div", { class: "grid", hidden: true }, bidang("Nama penyelenggara", namaBaru), bidang("Jenis", tipeBaru));
  const blokDj = h("div", { class: "bidang", hidden: true }, h("label", { for: "dj" }, "Direktorat Jenderal"), selDj);
  const blokPw = h("div", { class: "bidang", style: "margin-top:12px", hidden: true }, h("label", { for: "pw" }, "Kata sandi"), pw,
    h("span", { class: "petunjuk" }, "Akun demo. Kata sandi untuk semua peran: " + PASSWORD_DEMO));
  const atur = () => {
    blokOrg.hidden = peran !== "pelaku";
    blokDj.hidden = !(peran === "operator" || peran === "atasan");
    blokBaru.hidden = !(peran === "pelaku" && selOrg.value === "__baru");
    blokPw.hidden = !peran;
  };
  selOrg.addEventListener("change", atur);
  const AKUN = [
    ["pelaku", "Pelaku Sektor", "Pengembang atau penyelenggara sistem KA. Mengisi dan mengirim penilaian."],
    ["operator", "Operator", "Memverifikasi penilaian, mengajukan ekspor, dan mengelola pertanyaan tambahan."],
    ["atasan", "Atasan", "Menyetujui atau mengembalikan ajuan ekspor ke Sistem Pemantauan Terpadu."],
  ];
  const masuk = () => {
    if (!peran) { galat.textContent = "Pilih peran terlebih dahulu."; return; }
    if (pw.value !== PASSWORD_DEMO) { galat.textContent = "Kata sandi salah. Untuk akun demo, gunakan: " + PASSWORD_DEMO; return; }
    if (peran === "pelaku") {
      let org = selOrg.value, tipe;
      if (org === "__baru") {
        org = namaBaru.value.trim();
        if (!org) { galat.textContent = "Nama penyelenggara wajib diisi."; return; }
        tipe = tipeBaru.value;
      } else tipe = orgs.get(org).tipe;
      const pj = orgs.get(org)?.pj || "Pelaku Sektor Demo";
      sesi = { peran, org, tipe, dirjen: dirjenDari(tipe), nama: pj, judul: "Pelaku Sektor" };
    } else {
      const dj = selDj.value;
      sesi = { peran, dirjen: dj, nama: (peran === "operator" ? "Operator Demo " : "Atasan Demo ") + dj, judul: (peran === "operator" ? "Operator" : "Atasan") + " Ditjen " + dj };
    }
    sessionStorage.setItem("pm:sesi", JSON.stringify(sesi));
    tab = ""; pilihPen = null; pilihSis = null; filterStatus = null;
    renderShell();
  };
  pw.addEventListener("keydown", (e) => { if (e.key === "Enter") masuk(); });
  $("#main").replaceChildren(h("div", { class: "kartu masuk-kartu" },
    h("h1", {}, "Masuk"),
    h("p", { class: "desc" }, "Pilih peran untuk mencoba alur penilaian mandiri pemanfaatan kecerdasan artifisial."),
    h("div", { class: "pilih-akun" }, AKUN.map(([k, j, ket]) => h("label", {},
      h("input", { type: "radio", name: "akun", value: k, onchange: () => { peran = k; atur(); } }),
      h("div", {}, h("strong", {}, j), h("span", {}, ket))))),
    blokOrg, blokBaru, blokDj,
    blokPw,
    galat,
    h("div", { style: "margin-top:16px" }, h("button", { class: "tombol", style: "width:100%", onclick: masuk }, "Masuk"))));
}

function keluar() {
  sessionStorage.removeItem("pm:sesi");
  sesi = null; pesan = null; pilihPen = null; pilihSis = null; staged = {};
  viewLogin();
}
$("#keluar").addEventListener("click", keluar);

function renderShell() {
  if (!sesi) return viewLogin();
  $("#app").classList.remove("masuk");
  $("#who-nama").textContent = sesi.nama;
  $("#who-peran").textContent = sesi.judul + (sesi.org ? " · " + sesi.org : "");
  $("#mode").textContent = Store.mode === "bersama"
    ? "Data bersama: semua pengguna artefak melihat data yang sama."
    : "Mode lokal: data hanya tersimpan di browser ini.";
  const daftar = TABS[sesi.peran];
  if (!daftar.some(([k]) => k === tab)) tab = daftar[0][0];
  $("#tabs").replaceChildren(...daftar.map(([k, l]) => h("button", {
    "aria-current": k === tab ? "page" : null,
    onclick: () => { tab = k; pilihPen = null; pilihSis = null; pesan = null; staged = {}; renderShell(); },
  }, l)));
  render();
}

async function render() {
  if (!sesi) return viewLogin();
  try {
    const d = await muat();
    let nodes;
    if (pilihPen) {
      const p = d.pen.find((x) => x.id === pilihPen);
      if (!p) { pilihPen = null; return render(); }
      nodes = (adalah("pelaku") && ["draft", "dikembalikan"].includes(p.status)) ? viewEdit(p, d) : viewDetail(p, d);
    } else if (pilihSis) {
      nodes = viewSistem(d.sis.find((x) => x.id === pilihSis), d);
    } else {
      nodes = await VIEWS[tab](d);
    }
    const n = pesan ? h("div", { class: "notif " + (pesan.ok ? "ok" : "err"), role: "status" }, pesan.teks) : null;
    pesan = null;
    const seed = kartuSeed(d.pert);
    $("#main").replaceChildren(...(n ? [n] : []), ...(seed && !pilihPen ? [seed] : []), ...nodes);
    window.scrollTo(0, 0);
  } catch (e) {
    $("#main").replaceChildren(h("div", { class: "notif err" }, "Terjadi kesalahan: " + (e.message || e)));
  }
}

const buka = (p) => { pilihPen = p.id; staged = {}; render(); };
const simpanPen = async (p) => { p.updatedAt = kini(); await Store.put("penilaian", p.id, p); };

/* ---------- Pelaku Sektor ---------- */

function milikSaya(d) {
  const sis = d.sis.filter((s) => s.orgNama === sesi.org);
  const pen = d.pen.filter((p) => p.orgNama === sesi.org);
  return { sis, pen };
}

function viewSistemSaya(d) {
  const { sis, pen } = milikSaya(d);
  const terakhir = (s) => pen.filter((p) => p.sistemId === s.id).sort((a, b) => b.nomor - a.nomor)[0];
  const st = { draft: 0, proses: 0, kembali: 0, valid: 0 };
  for (const s of sis) {
    const t = terakhir(s);
    if (!t) continue;
    if (t.status === "draft") st.draft++; else if (t.status === "disampaikan") st.proses++;
    else if (t.status === "dikembalikan") st.kembali++; else st.valid++;
  }
  return [
    kepala("Sistem KA saya", `${sesi.org} · disampaikan ke Ditjen ${sesi.dirjen}`,
      h("button", { class: "tombol", onclick: () => { tab = "daftar"; renderShell(); } }, "+ Daftarkan sistem")),
    h("div", { class: "stat-grid" }, stat(sis.length, "Sistem terdaftar"), stat(st.draft, "Draft"), stat(st.proses, "Menunggu verifikasi operator"),
      stat(st.kembali, "Perlu perbaikan", st.kembali > 0), stat(st.valid, "Tervalidasi")),
    sis.length ? h("div", { class: "tabel" }, h("table", {},
      h("thead", {}, h("tr", {}, h("th", {}, "Sistem KA"), h("th", {}, "Risiko"), h("th", {}, "Penilaian terakhir"), h("th", {}, "Status"), h("th", {}, "Tenggat"))),
      h("tbody", {}, sis.map((s) => {
        const t = terakhir(s);
        return h("tr", { class: "klik", onclick: () => { pilihSis = s.id; render(); } },
          h("td", {}, h("div", { class: "judul" }, s.nama), h("div", { class: "sub" }, s.teknologi)),
          h("td", {}, chip(s.risiko)),
          h("td", {}, t ? chip(t.jenis, t.jenis === "awal" ? "Awal" : "Ulang #" + (t.nomor - 1)) : "-"),
          h("td", {}, t ? [chip(t.status), h("div", { class: "sub" }, STATUS_KET[t.status])] : "-"),
          h("td", { class: "nw" }, t ? [tgl(t.deadline), h("div", { class: "sub" }, sah(t) ? "" : tenggatEl(t))] : "-"));
      })))) : kartu(null, h("p", { class: "kosong-info" }, "Belum ada sistem. Daftarkan sistem pertama Anda.")),
  ];
}

function viewSistem(s, d) {
  if (!s) { pilihSis = null; return viewSistemSaya(d); }
  const ass = d.pen.filter((p) => p.sistemId === s.id).sort((a, b) => b.nomor - a.nomor);
  const bisaUlang = ass.length && sah(ass[0]);
  const jenis = new Set();
  const tglEl = h("input", { type: "date", id: "tp", max: hariIni() });
  const uraian = h("textarea", { id: "ur" });
  const galat = h("div", { class: "galat" });
  const form = bisaUlang ? kartu("Ajukan penilaian ulang",
    h("p", { class: "desc" }, "Gunakan bila terjadi perubahan signifikan. Disampaikan paling lambat 10 hari kerja setelah perubahan diterapkan."),
    h("div", { class: "bidang" }, h("span", { class: "label" }, "Jenis perubahan signifikan"),
      h("div", { class: "cek-grup" }, PERUBAHAN.map(([k, l]) => h("label", { class: "cek" },
        h("input", { type: "checkbox", onchange: (e) => (e.target.checked ? jenis.add(k) : jenis.delete(k)) }), l)))),
    h("div", { class: "grid", style: "margin-top:12px" }, bidang("Tanggal perubahan diterapkan", tglEl), bidang("Uraian perubahan", uraian, null, true)),
    galat,
    h("div", { style: "margin-top:12px" }, h("button", { class: "tombol", onclick: async () => {
      if (!jenis.size) return (galat.textContent = "Pilih minimal satu jenis perubahan.");
      if (!tglEl.value) return (galat.textContent = "Tanggal perubahan wajib diisi.");
      if (tglEl.value > hariIni()) return (galat.textContent = "Tanggal perubahan tidak boleh di masa depan.");
      if (!uraian.value.trim()) return (galat.textContent = "Uraian perubahan wajib diisi.");
      const last = ass[0];
      const p = buatPenilaian({ ...s, risiko: last.risiko, teknologi: last.teknologi, sektor: last.sektor, domisili: last.domisili, pj: last.pj, praRpm: false },
        "ulang", { nomor: last.nomor + 1, perubahan: [...jenis], tglPerubahan: tglEl.value, uraian: uraian.value.trim() }, d.pert, d.set, sesi.nama, last);
      p.id = "pen-" + idBaru();
      await Store.put("penilaian", p.id, p);
      notif("Penilaian ulang dibuat. Jawaban sebelumnya telah disalin; perbarui sesuai perubahan.");
      pilihPen = p.id; render();
    } }, "Buat penilaian ulang"))) : h("div", { class: "kartu" }, h("p", { class: "desc", style: "margin:0" }, "Penilaian ulang dapat diajukan setelah penilaian yang sedang berjalan berstatus Tervalidasi."));
  return [
    kembali("Sistem KA saya", () => { pilihSis = null; render(); }),
    kepala(s.nama, `${s.teknologi} · ${s.sektor} · ${s.domisili} · PJ: ${s.pj}`, chip(s.risiko)),
    tabelPen(ass, buka), form,
  ];
}

function viewDaftar(d) {
  const f = { nama: h("input", { type: "text", id: "nm" }), risiko: opsiSelect(["Tinggi", "Rendah"], "", "rs", "— pilih —"),
    tek: opsiSelect(TEKNOLOGI, "", "tk", "— pilih —"), tekLain: h("input", { type: "text", placeholder: "Sebutkan jenis teknologi", hidden: true }),
    sektor: opsiSelect(SEKTOR, SEKTOR[9], "sk"), dom: h("input", { type: "text", id: "dm" }), pj: h("input", { type: "text", id: "pj", value: sesi.nama }),
    op: h("input", { type: "date", id: "op" }), pra: h("input", { type: "checkbox" }) };
  f.tek.append(h("option", { value: "__lain" }, "Lainnya…"));
  f.tek.addEventListener("change", () => { f.tekLain.hidden = f.tek.value !== "__lain"; });
  const galat = h("div", { class: "galat" });
  return [
    kepala("Daftarkan sistem KA baru", "Penilaian awal wajib disampaikan paling lambat 5 hari kerja sebelum sistem beroperasi."),
    kartu("Identitas sistem",
      h("div", { class: "grid" },
        bidang("Nama penyelenggara", h("input", { type: "text", value: sesi.org, disabled: true })),
        bidang("Nama sistem KA", f.nama),
        bidang("Kategori risiko", f.risiko, "Ditentukan oleh Pelaku Sektor. Memengaruhi pertanyaan tambahan yang berlaku."),
        bidang("Jenis teknologi KA", h("div", {}, f.tek, f.tekLain)),
        bidang("Kementerian / sektor pengampu", f.sektor), bidang("Domisili penyelenggara", f.dom),
        bidang("Penanggung jawab", f.pj), bidang("Rencana tanggal beroperasi", f.op),
        h("div", { class: "penuh" }, h("label", { class: "cek-satu" }, f.pra, "Sistem sudah dimanfaatkan sebelum RPM berlaku (masa peralihan 6 bulan)"))),
      galat,
      h("div", { style: "margin-top:14px" }, h("button", { class: "tombol", onclick: async () => {
        const tek = f.tek.value === "__lain" ? f.tekLain.value.trim() : f.tek.value;
        const nama = f.nama.value.trim();
        const err = [];
        if (!nama) err.push("Nama sistem wajib diisi.");
        if (!f.risiko.value) err.push("Kategori risiko wajib dipilih.");
        if (!tek) err.push("Jenis teknologi wajib diisi.");
        if (!f.dom.value.trim()) err.push("Domisili wajib diisi.");
        if (!f.pj.value.trim()) err.push("Penanggung jawab wajib diisi.");
        if (!f.op.value && !f.pra.checked) err.push("Tanggal rencana beroperasi wajib diisi, atau centang sistem pra-RPM.");
        if (d.sis.some((s) => s.orgNama === sesi.org && s.nama.toLowerCase() === nama.toLowerCase())) err.push("Sistem dengan nama itu sudah terdaftar.");
        if (err.length) { galat.textContent = err.join(" "); return; }
        const s = { id: "sis-" + idBaru(), orgNama: sesi.org, tipe: sesi.tipe, nama, risiko: f.risiko.value, teknologi: tek, sektor: f.sektor.value,
          domisili: f.dom.value.trim(), pj: f.pj.value.trim(), praRpm: f.pra.checked, createdAt: kini() };
        const p = buatPenilaian(s, "awal", { nomor: 1, tglOperasi: f.op.value || null }, d.pert, d.set, sesi.nama);
        p.id = "pen-" + idBaru();
        await Store.put("sistem", s.id, s);
        await Store.put("penilaian", p.id, p);
        notif("Sistem didaftarkan. Lanjutkan mengisi penilaian awal.");
        tab = "sistem"; pilihPen = p.id; renderShell();
      } }, "Simpan dan lanjut isi penilaian"))),
  ];
}

// Formulir pengisian (Draft atau Dikembalikan)
function viewEdit(p, d) {
  if (p.status === "draft") { sinkronJawaban(p, d.pert); p.deadline = hitungTenggat(p, d.set); }
  const f = {
    risiko: opsiSelect(["Tinggi", "Rendah"], p.risiko, "rs", "— pilih —"),
    tek: opsiSelect(TEKNOLOGI, TEKNOLOGI.includes(p.teknologi) ? p.teknologi : (p.teknologi ? "__lain" : ""), "tk", "— pilih —"),
    tekLain: h("input", { type: "text", value: TEKNOLOGI.includes(p.teknologi) ? "" : p.teknologi || "", hidden: TEKNOLOGI.includes(p.teknologi) || !p.teknologi }),
    sektor: opsiSelect(SEKTOR, p.sektor, "sk", "— pilih —"), dom: h("input", { type: "text", value: p.domisili || "" }),
    pj: h("input", { type: "text", value: p.pj || "" }),
    op: h("input", { type: "date", value: p.tglOperasi || "" }), pra: h("input", { type: "checkbox", checked: p.praRpm }),
    tp: h("input", { type: "date", value: p.tglPerubahan || "", max: hariIni() }), ur: h("textarea", {}, p.uraian || ""),
    pern: h("input", { type: "checkbox", checked: p.pernyataan }),
  };
  f.tek.append(h("option", { value: "__lain", selected: f.tek.value === "__lain" }, "Lainnya…"));
  f.tek.value = TEKNOLOGI.includes(p.teknologi) ? p.teknologi : (p.teknologi ? "__lain" : "");
  f.tek.addEventListener("change", () => { f.tekLain.hidden = f.tek.value !== "__lain"; });
  const prb = new Set(p.perubahan || []);
  const galat = h("div", { class: "galat" });
  staged = {};

  const bacaForm = () => {
    p.risiko = f.risiko.value; p.teknologi = f.tek.value === "__lain" ? f.tekLain.value.trim() : f.tek.value;
    p.sektor = f.sektor.value; p.domisili = f.dom.value.trim(); p.pj = f.pj.value.trim(); p.pernyataan = f.pern.checked;
    if (p.jenis === "awal") { p.tglOperasi = f.op.value || null; p.praRpm = f.pra.checked; }
    else { p.perubahan = [...prb]; p.uraian = f.ur.value.trim(); p.tglPerubahan = f.tp.value || null; }
    p.deadline = hitungTenggat(p, d.set);
    p.jawaban.forEach((j, i) => { j.jawaban = jawabEl[i].value.trim(); });
  };

  const jawabEl = [];
  const kartuJ = p.jawaban.map((j, i) => {
    const ta = h("textarea", {}, j.jawaban || ""); jawabEl[i] = ta;
    staged[i] = [];
    const wadah = h("div", {});
    const gambar = () => {
      const lamp = j.lampiran || [];
      wadah.replaceChildren(
        lamp.length || staged[i].length ? h("div", { class: "thumbs" },
          lamp.map((l, x) => thumb(l, () => { j.lampiran.splice(x, 1); gambar(); })),
          staged[i].map((fl, x) => { const el = thumb({ nama: fl.name, ukuran: fl.size, url: URL.createObjectURL(fl) }, () => { staged[i].splice(x, 1); gambar(); }); return el; })) : null);
    };
    gambar();
    const input = h("input", { type: "file", class: "sembunyi", accept: "image/png,image/jpeg,image/webp", multiple: true, onchange: (e) => {
      const err = [];
      for (const fl of e.target.files) {
        const c = cekBerkas(fl);
        if (c) err.push(c);
        else if ((j.lampiran || []).length + staged[i].length >= BUKTI.maksBerkas) err.push(`${fl.name}: maksimal ${BUKTI.maksBerkas} gambar per pertanyaan.`);
        else staged[i].push(fl);
      }
      e.target.value = "";
      galat.textContent = err.join(" ");
      gambar();
    } });
    const bukti = j.bukti === "tidak" ? null : h("div", { style: "margin-top:10px" },
      h("span", { class: "label" }, "Bukti dukung (gambar) " + (j.bukti === "wajib" ? "— wajib" : "— opsional")),
      wadah,
      h("label", { class: "drop", style: "margin-top:6px" }, input, h("strong", {}, "Pilih gambar"),
        h("span", { class: "petunjuk" }, `PNG, JPG, atau WebP · maks. ${BUKTI.maksByte / 1048576} MB per berkas · ${BUKTI.maksBerkas} berkas per pertanyaan`)));
    return h("div", { class: "q-kartu" },
      h("div", { class: "q-judul" }, h("span", { class: "no" }, String(i + 1)), j.teks, j.kategori ? h("span", { class: "tag" }, j.kategori) : null,
        j.urutan >= 100 ? h("span", { class: "tag x" }, "Tambahan operator") : null),
      j.panduan ? h("div", { class: "petunjuk" }, j.panduan) : null, ta, bukti);
  });

  const simpan = async (kirim) => {
    galat.textContent = "";
    bacaForm();
    const err = [];
    for (let i = 0; i < p.jawaban.length; i++) {
      for (const fl of staged[i] || []) {
        try {
          const r = await Store.unggah(fl);
          if (!r.assetId) throw new Error("gagal");
          p.jawaban[i].lampiran.push({ assetId: r.assetId, url: r.url, nama: fl.name, ukuran: fl.size, tipe: fl.type });
        } catch (e) { err.push(`${fl.name}: gagal diunggah (${e.message || e.code || "kesalahan"}).`); }
      }
      staged[i] = [];
    }
    if (kirim) {
      if (!p.risiko) err.push("Kategori risiko wajib dipilih.");
      if (!p.teknologi) err.push("Jenis teknologi wajib diisi.");
      if (!p.sektor) err.push("Sektor wajib dipilih.");
      if (!p.domisili) err.push("Domisili wajib diisi.");
      if (!p.pj) err.push("Penanggung jawab wajib diisi.");
      if (p.jenis === "awal" && !p.tglOperasi && !p.praRpm) err.push("Tanggal rencana beroperasi wajib diisi.");
      if (p.jenis === "ulang") {
        if (!p.perubahan.length) err.push("Jenis perubahan wajib dipilih.");
        if (!p.uraian) err.push("Uraian perubahan wajib diisi.");
        if (!p.tglPerubahan) err.push("Tanggal perubahan wajib diisi.");
      }
      p.jawaban.forEach((j, i) => {
        const t = `Pertanyaan ${i + 1}`;
        if (j.jawaban.length < 10) err.push(`${t}: jawaban wajib diisi (minimal 10 karakter).`);
        if (j.bukti === "wajib" && !(j.lampiran || []).length) err.push(`${t}: bukti gambar wajib dilampirkan.`);
      });
      if (!p.pernyataan) err.push("Pernyataan kebenaran data wajib dicentang.");
    }
    if (kirim && !err.length) {
      p.status = "disampaikan"; p.submittedAt = kini();
      catat(p, sesi.nama, "disampaikan", `Penilaian disampaikan ke Ditjen ${p.dirjen}`);
      await simpanPen(p);
      notif(`Penilaian disampaikan ke Ditjen ${p.dirjen} dan menunggu verifikasi.`);
      return render();
    }
    await simpanPen(p);
    if (err.length) { notif("Tersimpan sebagai draft, tetapi: " + err.join(" "), false); }
    else notif("Draft tersimpan.");
    render();
  };

  const hapusBtn = p.status === "draft" ? (() => {
    let siap = false;
    const b = h("button", { class: "tombol bahaya", onclick: async () => {
      if (!siap) { siap = true; b.textContent = "Klik lagi untuk menghapus"; return; }
      await Store.hapus("penilaian", p.id);
      if (!d.pen.some((x) => x.sistemId === p.sistemId && x.id !== p.id)) await Store.hapus("sistem", p.sistemId);
      pilihPen = null; notif("Draft dihapus."); render();
    } }, "Hapus draft");
    return b;
  })() : null;

  return [
    kembali("Kembali", () => { pilihPen = null; render(); }),
    kepala(`Penilaian ${p.jenis === "awal" ? "awal" : "ulang"} — ${p.sistemNama}`,
      `${p.orgNama} · tenggat ${tgl(p.deadline)} · ${infoTenggat(p)[0]}`, chip(p.status)),
    p.status === "dikembalikan" ? h("div", { class: "banner-kembali" }, h("strong", {}, "Dikembalikan untuk diperbaiki."),
      p.catatanOperator ? h("div", {}, "Operator: " + p.catatanOperator) : null, p.catatanAtasan ? h("div", {}, "Atasan: " + p.catatanAtasan) : null,
      p.jawaban.filter((j) => ["klarifikasi", "tidak_sesuai"].includes(j.verdict)).map((j) => h("div", { class: "petunjuk" }, `• ${j.teks.slice(0, 70)}…: ${j.catatan || VERDICT[j.verdict]}`))) : null,
    kartu("1. Identitas sistem", h("div", { class: "grid" },
      bidang("Nama sistem KA", h("input", { type: "text", value: p.sistemNama, disabled: true })),
      bidang("Kategori risiko", f.risiko), bidang("Jenis teknologi KA", h("div", {}, f.tek, f.tekLain)),
      bidang("Kementerian / sektor pengampu", f.sektor), bidang("Domisili", f.dom), bidang("Penanggung jawab", f.pj),
      ...(p.jenis === "awal" ? [bidang("Rencana tanggal beroperasi", f.op, "Tenggat: 5 hari kerja sebelum tanggal ini."),
        h("div", {}, h("label", { class: "cek-satu", style: "margin-top:26px" }, f.pra, "Sudah dimanfaatkan sebelum RPM berlaku"))]
        : [h("div", { class: "bidang penuh" }, h("span", { class: "label" }, "Jenis perubahan signifikan"),
            h("div", { class: "cek-grup" }, PERUBAHAN.map(([k, l]) => h("label", { class: "cek" },
              h("input", { type: "checkbox", checked: prb.has(k), onchange: (e) => (e.target.checked ? prb.add(k) : prb.delete(k)) }), l)))),
          bidang("Tanggal perubahan diterapkan", f.tp, "Tenggat: 10 hari kerja setelah tanggal ini."), bidang("Uraian perubahan", f.ur, null, true)]))),
    kartu("2. Pertanyaan penilaian", h("p", { class: "desc" }, "Jawab dengan uraian teks. Bukti dukung berupa gambar."), ...kartuJ),
    kartu("3. Pernyataan", h("label", { class: "cek-satu" }, f.pern, PERNYATAAN)),
    galat,
    h("div", { class: "aksi-bar sticky-aksi" },
      h("button", { class: "tombol sekunder", onclick: () => simpan(false) }, "Simpan draft"),
      h("button", { class: "tombol", onclick: () => simpan(true) }, "Kirim penilaian"), hapusBtn),
  ];
}

/* ---------- Detail (semua peran) dan keputusan ---------- */

function viewDetail(p, d) {
  const operatorBisa = adalah("operator") && p.status === "disampaikan";
  const verd = {}, revEl = {};
  const catUmum = h("textarea", {}, operatorBisa ? p.catatanOperator || "" : "");
  const galat = h("div", { class: "galat" });

  const blokJawab = p.jawaban.map((j, i) => {
    let rev = null;
    if (operatorBisa) {
      verd[i] = j.verdict;
      revEl[i] = h("input", { type: "text", placeholder: "Catatan untuk jawaban ini (opsional)", value: j.catatan || "" });
      rev = h("div", { class: "review" }, h("strong", { class: "petunjuk" }, "Penilaian operator"),
        h("div", { class: "baris" }, Object.entries(VERDICT).map(([k, l]) => h("label", { class: "cek-satu" },
          h("input", { type: "radio", name: "v" + i, checked: j.verdict === k, onchange: () => { verd[i] = k; } }), l))), revEl[i]);
    } else if (j.verdict) {
      rev = h("div", { class: "review" }, h("div", {}, chip(j.verdict.replace("_", "-"), VERDICT[j.verdict]), j.catatan ? " " + j.catatan : ""));
    }
    return h("div", { class: "q-kartu" },
      h("div", { class: "q-judul" }, h("span", { class: "no" }, String(i + 1)), j.teks, j.kategori ? h("span", { class: "tag" }, j.kategori) : null,
        j.urutan >= 100 ? h("span", { class: "tag x" }, "Tambahan operator") : null),
      h("div", { class: "jawab" }, j.jawaban || "—"),
      (j.lampiran || []).length ? h("div", { class: "thumbs" }, j.lampiran.map((l) => thumb(l))) : (j.bukti === "wajib" ? h("div", { class: "petunjuk tg-bad" }, "Bukti wajib belum dilampirkan.") : null),
      rev);
  });

  const aksi = async (fn) => { try { await fn(); } catch (e) { galat.textContent = "Gagal menyimpan: " + (e.message || e.code || e); } };
  let panelAksi = null;
  if (operatorBisa) {
    const baca = () => { p.jawaban.forEach((j, i) => { j.verdict = verd[i] || null; j.catatan = revEl[i].value.trim() || null; }); p.catatanOperator = catUmum.value.trim(); };
    panelAksi = kartu("Keputusan operator",
      bidang("Catatan umum", catUmum, "Wajib diisi bila dikembalikan ke Pelaku Sektor.", true), galat,
      h("div", { class: "aksi-bar", style: "margin:12px 0 0;padding:0;border:0" },
        h("button", { class: "tombol", onclick: () => aksi(async () => {
          baca();
          if (p.jawaban.some((j) => !j.verdict)) { await simpanPen(p); galat.textContent = "Beri penilaian pada setiap jawaban sebelum memverifikasi."; return; }
          if (p.jawaban.some((j) => j.verdict !== "sesuai")) { await simpanPen(p); galat.textContent = "Ada jawaban yang belum sesuai. Penilaian belum dapat divalidasi: kembalikan ke Pelaku Sektor dengan catatan."; return; }
          p.status = "tervalidasi"; p.verifiedAt = kini(); p.validatedAt = p.verifiedAt; p.syncedAt = null;
          catat(p, sesi.nama, "tervalidasi", p.catatanOperator || "Terverifikasi dan divalidasi operator");
          await simpanPen(p); notif("Penilaian terverifikasi dan berstatus Tervalidasi. Ekspor diajukan melalui tab Persetujuan Ekspor."); pilihPen = null; render();
        }) }, "Verifikasi (Tervalidasi)"),
        h("button", { class: "tombol bahaya", onclick: () => aksi(async () => {
          baca();
          if (!p.catatanOperator) { galat.textContent = "Catatan umum wajib diisi saat mengembalikan."; return; }
          p.status = "dikembalikan"; catat(p, sesi.nama, "dikembalikan", p.catatanOperator);
          await simpanPen(p); notif("Penilaian dikembalikan ke Pelaku Sektor."); pilihPen = null; render();
        }) }, "Kembalikan ke Pelaku Sektor"),
        h("button", { class: "tombol sekunder", onclick: () => aksi(async () => { baca(); await simpanPen(p); notif("Penilaian operator disimpan."); render(); }) }, "Simpan saja")));
  } else if (p.catatanOperator || p.catatanAtasan) {
    panelAksi = kartu("Catatan", p.catatanOperator ? h("p", {}, "Operator: " + p.catatanOperator) : null, p.catatanAtasan ? h("p", {}, "Atasan: " + p.catatanAtasan) : null);
  }

  const alur = ["draft", "disampaikan", "tervalidasi", "diekspor"];
  const idx = alur.indexOf(p.status === "dikembalikan" ? "disampaikan" : p.status);
  return [
    kembali("Kembali", () => { pilihPen = null; render(); }),
    kepala(p.sistemNama, `${p.orgNama} · Ditjen ${p.dirjen}`, h("div", {}, chip(p.risiko), " ", chip(p.jenis, p.jenis === "awal" ? "Awal" : "Ulang #" + (p.nomor - 1)), " ", chip(p.status))),
    h("div", { class: "dua" }, h("div", {},
      kartu("Identitas sistem", kv([["Penyelenggara", `${p.orgNama} (${p.tipe})`], ["Nama sistem KA", p.sistemNama], ["Kategori risiko", p.risiko],
        ["Jenis teknologi KA", p.teknologi], ["Kementerian / sektor", p.sektor], ["Domisili", p.domisili], ["Penanggung jawab", p.pj]])),
      kartu("Jadwal", kv(p.jenis === "awal"
        ? [["Rencana beroperasi", tgl(p.tglOperasi) + (p.praRpm ? " (pra-RPM, masa peralihan)" : "")], ["Tenggat", [tgl(p.deadline), " · ", tenggatEl(p)]]]
        : [["Perubahan signifikan", perubahanLabel(p.perubahan)], ["Diterapkan", tgl(p.tglPerubahan)], ["Uraian", p.uraian], ["Tenggat", [tgl(p.deadline), " · ", tenggatEl(p)]]])),
      kartu("Pertanyaan dan jawaban", ...blokJawab), panelAksi),
      h("div", { class: "samping" },
        kartu("Alur", h("ul", { class: "alur" }, alur.map((s, i) => h("li", { class: i < idx || (p.status === "diekspor" && i === idx) ? "selesai" : i === idx ? "kini" : "" },
          STATUS[s] + (i === idx && p.status !== "diekspor" ? " — " + STATUS_KET[p.status] : ""))))),
        kartu("Riwayat", timeline(p.riwayat)))),
  ];
}

/* ---------- Operator dan atasan ---------- */

function viewAntrean(d) {
  const awal = "disampaikan";
  if (!filterStatus) filterStatus = awal;
  const mine = d.pen.filter((p) => p.dirjen === sesi.dirjen && p.status !== "draft");
  const hitung = (k) => (k === "semua" ? mine.length : mine.filter((p) => p.status === k).length);
  const list = mine.filter((p) => filterStatus === "semua" || p.status === filterStatus)
    .sort((a, b) => (a.submittedAt || "").localeCompare(b.submittedAt || ""));
  return [
    kepala("Antrean verifikasi", DIRJEN[sesi.dirjen]),
    pilBar([["disampaikan", "Disampaikan"], ["dikembalikan", "Dikembalikan"], ["tervalidasi", "Tervalidasi"], ["diekspor", "Diekspor"], ["semua", "Semua"]],
      filterStatus, hitung, (k) => { filterStatus = k; render(); }),
    tabelPen(list, buka),
  ];
}

function hitungRekap(pen, dj, tahun, sem) {
  const a = sem === "2" ? `${tahun}-07-01` : `${tahun}-01-01`, b = sem === "1" ? `${tahun}-06-30` : `${tahun}-12-31`;
  const rows = pen.filter((p) => p.dirjen === dj && p.submittedAt && p.submittedAt.slice(0, 10) >= a && p.submittedAt.slice(0, 10) <= b)
    .sort((x, y) => x.submittedAt.localeCompare(y.submittedAt));
  const last = new Map(); rows.forEach((p) => last.set(p.sistemId, p));
  const u = (arr) => new Set(arr).size;
  const sektor = {}; [...last.values()].forEach((p) => { sektor[p.sektor] = (sektor[p.sektor] || 0) + 1; });
  return { rows, pelaku: u(rows.map((p) => p.orgNama)), sistem: last.size,
    tinggi: [...last.values()].filter((p) => p.risiko === "Tinggi").length, rendah: [...last.values()].filter((p) => p.risiko === "Rendah").length,
    awal: rows.filter((p) => p.jenis === "awal").length, ulang: rows.filter((p) => p.jenis === "ulang").length,
    status: Object.fromEntries(["disampaikan", "dikembalikan", "tervalidasi", "diekspor"].map((s) => [s, rows.filter((p) => p.status === s).length])),
    terlambat: rows.filter((p) => p.deadline && p.submittedAt.slice(0, 10) > p.deadline).length,
    vPelaku: u(rows.filter(sah).map((p) => p.orgNama)), vSistem: u(rows.filter(sah).map((p) => p.sistemId)),
    sektor: Object.entries(sektor).sort((x, y) => y[1] - x[1]) };
}

async function simpanBerkas(nama, blob) {
  const dl = window.claude && (await window.claude.use("downloads").catch(() => null));
  if (dl) { await dl.save({ filename: nama, data: blob }); return; }
  if (Store.mode === "bersama") throw new Error("Berkas tidak bisa disimpan di tampilan ini.");
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: nama }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function excelRekap(r, d, tahun, sem) {
  const wb = XLSX.utils.book_new();
  const lap = [["REKAPITULASI PENILAIAN MANDIRI PEMANFAATAN KECERDASAN ARTIFISIAL"], [`Tahun ${tahun} — ${{ 1: "Semester I", 2: "Semester II", all: "Satu tahun" }[sem]}`], [`Unit: Ditjen ${sesi.dirjen}`], [],
    ["Jumlah Pelaku Sektor yang telah melaporkan", r.pelaku], ["Jumlah Sistem yang telah melaporkan", r.sistem],
    ["Jumlah Sistem KA Kategori Risiko Tinggi", r.tinggi], ["Jumlah Sistem KA Kategori Risiko Rendah", r.rendah],
    ["Penilaian awal disampaikan", r.awal], ["Penilaian ulang disampaikan", r.ulang],
    ["Berstatus Tervalidasi (sistem)", r.vSistem], ["Disampaikan melewati tenggat", r.terlambat]];
  const ws1 = XLSX.utils.aoa_to_sheet(lap); ws1["!cols"] = [{ wch: 52 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws1, "Laporan");
  const dasar = d.pert.filter((q) => q.dasar);
  const kepalaT = ["No", "Nama Penyelenggara Sistem KA", "Nama Sistem KA", "Kategori Risiko", "Jenis Teknologi KA", "Kementerian / sektor pengampu",
    "Domisili", "Penanggung Jawab", "Jenis Penilaian", "Status", "Tgl Disampaikan", "Tgl Tervalidasi", "Tenggat", ...dasar.map((q) => q.teks), "Pertanyaan tambahan (ringkas)"];
  const baris = r.rows.map((p, i) => [i + 1, p.orgNama, p.sistemNama, p.risiko, p.teknologi, p.sektor, p.domisili, p.pj,
    p.jenis === "awal" ? "Awal" : "Ulang", STATUS[p.status], (p.submittedAt || "").slice(0, 10), (p.validatedAt || "").slice(0, 10), p.deadline || "",
    ...dasar.map((q) => (p.jawaban.find((j) => j.qid === q.id) || {}).jawaban || ""),
    p.jawaban.filter((j) => !dasar.some((q) => q.id === j.qid)).map((j) => `${j.teks}: ${j.jawaban}`).join(" | ")]);
  const ws2 = XLSX.utils.aoa_to_sheet([kepalaT, ...baris]);
  ws2["!cols"] = kepalaT.map((k, i) => ({ wch: i < 13 ? 20 : 45 }));
  XLSX.utils.book_append_sheet(wb, ws2, "Penilaian Mandiri");
  return XLSX.write(wb, { bookType: "xlsx", type: "array" });
}

function viewRekap(d) {
  const r = hitungRekap(d.pen, sesi.dirjen, tahunRekap, semRekap);
  const pesanEl = h("span", { class: "petunjuk" });
  const selT = opsiSelect([0, 1, 2].map((i) => String(new Date().getFullYear() - i)), String(tahunRekap), "th");
  const selS = opsiSelect([["all", "Satu tahun"], ["1", "Semester I (Jan–Jun)"], ["2", "Semester II (Jul–Des)"]], semRekap, "sm");
  const terap = () => { tahunRekap = Number(selT.value); semRekap = selS.value; render(); };
  selT.addEventListener("change", terap); selS.addEventListener("change", terap);
  return [
    kepala("Rekapitulasi penilaian mandiri", `Ditjen ${sesi.dirjen} · mengikuti format "Rekapitulasi Pengawasan Sektor" butir 2.a`,
      h("div", {}, h("button", { class: "tombol", onclick: async () => {
        try { await simpanBerkas(`rekap-penilaian-mandiri-${sesi.dirjen}-${tahunRekap}-${semRekap}.xlsx`,
          new Blob([excelRekap(r, d, tahunRekap, semRekap)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); pesanEl.textContent = "Excel disimpan."; }
        catch (e) { pesanEl.textContent = "Excel belum tersimpan: " + (e.message || e.code || "dibatalkan"); }
      } }, "Unduh Excel"), h("div", {}, pesanEl))),
    h("div", { class: "kartu filter-bar" }, bidang("Tahun", selT), bidang("Periode", selS)),
    h("div", { class: "stat-grid" }, stat(r.pelaku, "Pelaku Sektor yang telah melaporkan"), stat(r.sistem, "Sistem yang telah melaporkan"),
      stat(r.tinggi, "Sistem risiko Tinggi", true), stat(r.rendah, "Sistem risiko Rendah")),
    h("div", { class: "grid" },
      kartu("Jenis dan status laporan", kv([["Penilaian awal", r.awal], ["Penilaian ulang", r.ulang],
        ...Object.entries(r.status).map(([k, v]) => [STATUS[k], v]), ["Melewati tenggat", r.terlambat],
        ["Tervalidasi (pelaku / sistem)", `${r.vPelaku} / ${r.vSistem}`]])),
      kartu("Sistem per sektor", r.sektor.length ? r.sektor.map(([s, n]) => h("div", {}, h("div", { class: "petunjuk" }, `${s} — ${n}`),
        h("div", { class: "bar" }, h("i", { style: `width:${Math.round((n / r.sistem) * 100)}%` })))) : h("p", { class: "kosong-info" }, "Belum ada data."))),
  ];
}

/* ---------- Persetujuan ekspor ke Sistem Pemantauan Terpadu ---------- */

const chipAj = (st) => chip(st, AJUAN[st]);
const catatAj = (a, aksi, detail = "") => { (a.riwayat = a.riwayat || []).push({ at: kini(), oleh: sesi.nama, aksi, detail }); };
const simpanAj = async (a) => { a.updatedAt = kini(); await Store.put("ajuan", a.id, a); };
const jalankan = async (galat, fn) => { try { await fn(); } catch (e) { galat.textContent = "Gagal menyimpan: " + (e.message || e.code || e); } };
const riwayatAj = (r = []) => h("ul", { class: "riwayat" }, r.length ? r.map((x) => h("li", {},
  h("span", { class: "waktu" }, tglJam(x.at) + " · " + x.oleh), h("strong", {}, AJUAN[x.aksi] || x.aksi),
  x.detail ? h("span", { class: "detail" }, " — " + x.detail) : null)) : [h("li", {}, "Belum ada riwayat.")]);

function tabelIsiAjuan(items, opsi = {}) {
  return h("div", { class: "tabel", style: "margin:8px 0" }, h("table", {},
    h("thead", {}, h("tr", {}, opsi.centang ? h("th", {}, "") : null, h("th", {}, "Sistem / Penyelenggara"), h("th", {}, "Risiko"), h("th", {}, "Jenis"), h("th", {}, "Tervalidasi"), h("th", {}, "Status"))),
    h("tbody", {}, items.map((p) => h("tr", { class: "klik", onclick: () => buka(p) },
      opsi.centang ? h("td", { onclick: (e) => e.stopPropagation() }, opsi.centang(p)) : null,
      h("td", {}, h("div", { class: "judul" }, p.sistemNama), h("div", { class: "sub" }, p.orgNama)),
      h("td", {}, chip(p.risiko)), h("td", {}, chip(p.jenis, p.jenis === "awal" ? "Awal" : "Ulang #" + (p.nomor - 1))),
      h("td", { class: "nw" }, tgl(p.validatedAt)), h("td", {}, chip(p.status)))))));
}

const isiAjuan = (a, d) => a.penilaianIds.map((id) => d.pen.find((p) => p.id === id)).filter(Boolean);

function viewEksporOperator(d) {
  const mine = d.ajuan.filter((a) => a.dirjen === sesi.dirjen);
  const dipakai = new Set(mine.filter((a) => AJUAN_AKTIF.includes(a.status)).flatMap((a) => a.penilaianIds));
  const siap = d.pen.filter((p) => p.dirjen === sesi.dirjen && p.status === "tervalidasi" && !dipakai.has(p.id))
    .sort((a, b) => (a.validatedAt || "").localeCompare(b.validatedAt || ""));

  // Formulir ajuan baru: tombol aktif hanya bila tanggal persetujuan ekspor terisi dan ada penilaian terpilih.
  const pilih = new Set(siap.map((p) => p.id));
  const tglEl = h("input", { type: "date", id: "tpe" });
  const catEl = h("textarea", {});
  const galat = h("div", { class: "galat" });
  const tombol = h("button", { class: "tombol", disabled: true, onclick: () => jalankan(galat, async () => {
    if (!tglEl.value || !pilih.size) return;
    const a = { id: idBaru(), dirjen: sesi.dirjen, status: "diajukan", tglPersetujuan: tglEl.value, penilaianIds: siap.filter((p) => pilih.has(p.id)).map((p) => p.id),
      catatanOperator: catEl.value.trim(), catatanAtasan: "", riwayat: [], createdAt: kini() };
    catatAj(a, "diajukan", `Tanggal persetujuan ekspor ${tgl(a.tglPersetujuan)}, ${a.penilaianIds.length} penilaian` + (a.catatanOperator ? ". " + a.catatanOperator : ""));
    await simpanAj(a); notif("Ajuan ekspor dikirim ke Atasan."); render();
  }) }, "Ajukan ekspor ke Atasan");
  const segarkan = () => { tombol.disabled = !(tglEl.value && pilih.size); info.textContent = pilih.size + " penilaian dipilih"; };
  const info = h("span", { class: "petunjuk" });
  tglEl.addEventListener("input", segarkan); tglEl.addEventListener("change", segarkan);
  const centang = (p) => h("input", { type: "checkbox", checked: true, "aria-label": "Pilih " + p.sistemNama,
    onchange: (e) => { if (e.target.checked) pilih.add(p.id); else pilih.delete(p.id); segarkan(); } });
  segarkan();

  const kartuAjuan = (a) => {
    const items = isiAjuan(a, d);
    const g = h("div", { class: "galat" });
    const aksi = [];
    if (a.status === "disetujui") {
      aksi.push(h("button", { class: "tombol", onclick: () => jalankan(g, async () => {
        // Hanya penilaian dalam ajuan yang sudah disetujui yang diekspor.
        const waktu = kini();
        for (const p of items) {
          if (p.status !== "tervalidasi") continue;
          p.status = "diekspor"; p.syncedAt = waktu;
          catat(p, sesi.nama, "diekspor", "Diekspor ke Sistem Pemantauan Terpadu (persetujuan ekspor " + tgl(a.tglPersetujuan) + ")");
          await simpanPen(p);
        }
        a.status = "diekspor"; a.tglEkspor = waktu; catatAj(a, "diekspor", items.length + " penilaian berstatus Diekspor");
        await simpanAj(a); notif(`${items.length} penilaian diekspor ke Sistem Pemantauan Terpadu. Status berubah menjadi Diekspor.`); render();
      }) }, "Ekspor ke Sistem Pemantauan Terpadu"));
    }
    if (a.status === "dikembalikan") {
      const tglBaru = h("input", { type: "date" });
      const ajukanUlang = h("button", { class: "tombol", disabled: true, onclick: () => jalankan(g, async () => {
        a.status = "diajukan"; a.tglPersetujuan = tglBaru.value; catatAj(a, "diajukan", "Diajukan ulang, tanggal persetujuan ekspor " + tgl(a.tglPersetujuan));
        await simpanAj(a); notif("Ajuan ekspor diajukan ulang ke Atasan."); render();
      }) }, "Ajukan ulang ke Atasan");
      tglBaru.addEventListener("input", () => { ajukanUlang.disabled = !tglBaru.value; });
      tglBaru.addEventListener("change", () => { ajukanUlang.disabled = !tglBaru.value; });
      aksi.push(bidang("Tanggal persetujuan ekspor", tglBaru, "Isi kembali untuk mengaktifkan pengajuan ulang."), ajukanUlang);
    }
    if (a.status === "dikembalikan" || a.status === "diajukan") {
      aksi.push(h("button", { class: "tombol sekunder", onclick: () => jalankan(g, async () => {
        a.status = "dibatalkan"; catatAj(a, "dibatalkan", "Ajuan dibatalkan oleh operator"); await simpanAj(a); notif("Ajuan dibatalkan. Penilaian kembali ke daftar siap diajukan."); render();
      }) }, "Batalkan ajuan"));
    }
    return kartu(null,
      h("div", { class: "kepala-ajuan" }, h("strong", {}, `Ajuan ${tgl(a.createdAt)} · persetujuan ekspor ${tgl(a.tglPersetujuan)}`), " ", chipAj(a.status)),
      h("p", { class: "desc" }, `${items.length} penilaian` + (a.catatanOperator ? " · Catatan operator: " + a.catatanOperator : "")),
      a.status === "dikembalikan" && a.catatanAtasan ? h("div", { class: "notif err" }, "Dikembalikan oleh Atasan: " + a.catatanAtasan) : null,
      tabelIsiAjuan(items), g, h("div", { class: "aksi-bar", style: "margin:8px 0 0;padding:0;border:0" }, aksi),
      h("details", {}, h("summary", {}, "Riwayat ajuan"), riwayatAj(a.riwayat)));
  };

  const tampil = mine.filter((a) => a.status !== "dibatalkan");
  return [
    kepala("Persetujuan Ekspor", `Ditjen ${sesi.dirjen} · ajukan penilaian Tervalidasi ke Atasan, lalu ekspor setelah disetujui`),
    h("div", { class: "stat-grid" }, stat(siap.length, "Tervalidasi, siap diajukan"), stat(mine.filter((a) => a.status === "diajukan").length, "Menunggu persetujuan Atasan"),
      stat(mine.filter((a) => a.status === "dikembalikan").length, "Dikembalikan Atasan", mine.some((a) => a.status === "dikembalikan")),
      stat(mine.filter((a) => a.status === "disetujui").length, "Disetujui, siap diekspor"), stat(mine.filter((a) => a.status === "diekspor").length, "Ajuan telah diekspor")),
    kartu("Ajuan ekspor baru",
      siap.length ? [h("p", { class: "desc" }, "Pilih penilaian Tervalidasi, isi tanggal persetujuan ekspor, lalu ajukan ke Atasan. Tombol aktif setelah tanggal terisi."),
        tabelIsiAjuan(siap, { centang }),
        h("div", { class: "grid" }, bidang("Tanggal persetujuan ekspor", tglEl, "Wajib diisi untuk mengaktifkan tombol ajuan."), bidang("Catatan untuk Atasan (opsional)", catEl)),
        galat, h("div", { style: "margin-top:12px;display:flex;gap:12px;align-items:center" }, tombol, info)]
        : h("p", { class: "kosong-info" }, "Tidak ada penilaian Tervalidasi yang siap diajukan. Penilaian muncul di sini setelah diverifikasi operator.")),
    h("h2", { style: "margin:20px 0 8px" }, "Daftar ajuan"),
    ...(tampil.length ? tampil.map(kartuAjuan) : [h("p", { class: "kosong-info" }, "Belum ada ajuan ekspor.")]),
  ];
}

function viewEksporAtasan(d) {
  const mine = d.ajuan.filter((a) => a.dirjen === sesi.dirjen && a.status !== "dibatalkan");
  const menunggu = mine.filter((a) => a.status === "diajukan");

  const kartuAjuan = (a) => {
    const items = isiAjuan(a, d);
    const g = h("div", { class: "galat" });
    let aksi = null;
    if (a.status === "diajukan") {
      const cat = h("textarea", {});
      const sudah = h("input", { type: "checkbox", id: "rev" + a.id });
      const setuju = h("button", { class: "tombol", disabled: true, onclick: () => jalankan(g, async () => {
        a.status = "disetujui"; a.catatanAtasan = cat.value.trim(); catatAj(a, "disetujui", a.catatanAtasan || "Ekspor disetujui");
        await simpanAj(a); notif("Persetujuan ekspor diberikan. Operator dapat mengekspor ke Sistem Pemantauan Terpadu."); render();
      }) }, "Persetujuan Ekspor");
      sudah.addEventListener("change", () => { setuju.disabled = !sudah.checked; });
      aksi = [
        h("p", { class: "desc" }, "Review daftar penilaian di atas (klik baris untuk melihat isi jawaban), lalu centang pernyataan review untuk mengaktifkan persetujuan."),
        h("label", { class: "centang-baris", for: "rev" + a.id }, sudah, " Saya telah mereview ajuan ini"),
        bidang("Catatan untuk Operator", cat, "Wajib diisi bila ajuan dikembalikan.", true), g,
        h("div", { class: "aksi-bar", style: "margin:12px 0 0;padding:0;border:0" }, setuju,
          h("button", { class: "tombol bahaya", onclick: () => jalankan(g, async () => {
            if (!cat.value.trim()) { g.textContent = "Catatan wajib diisi saat mengembalikan ajuan."; return; }
            a.status = "dikembalikan"; a.catatanAtasan = cat.value.trim(); catatAj(a, "dikembalikan", a.catatanAtasan);
            await simpanAj(a); notif("Ajuan dikembalikan ke Operator beserta catatan."); render();
          }) }, "Kembalikan ke Operator"))];
    }
    return kartu(null,
      h("div", { class: "kepala-ajuan" }, h("strong", {}, `Ajuan ${tgl(a.createdAt)} · persetujuan ekspor ${tgl(a.tglPersetujuan)}`), " ", chipAj(a.status)),
      h("p", { class: "desc" }, `${items.length} penilaian` + (a.catatanOperator ? " · Catatan operator: " + a.catatanOperator : "")),
      a.status !== "diajukan" && a.catatanAtasan ? h("p", { class: "desc" }, "Catatan Atasan: " + a.catatanAtasan) : null,
      tabelIsiAjuan(items), aksi,
      h("details", {}, h("summary", {}, "Riwayat ajuan"), riwayatAj(a.riwayat)));
  };

  return [
    kepala("Persetujuan Ekspor", `Ditjen ${sesi.dirjen} · tinjau ajuan ekspor dari Operator`,
      h("button", { class: "tombol", disabled: !menunggu.length, title: menunggu.length ? "" : "Belum ada ajuan ekspor",
        onclick: () => { const el = document.querySelector('[id^="rev"]'); if (el) el.scrollIntoView({ block: "center" }); } },
        menunggu.length ? `Persetujuan Ekspor (${menunggu.length} ajuan)` : "Persetujuan Ekspor")),
    h("div", { class: "stat-grid" }, stat(menunggu.length, "Menunggu persetujuan", menunggu.length > 0), stat(mine.filter((a) => a.status === "disetujui").length, "Disetujui, belum diekspor"),
      stat(mine.filter((a) => a.status === "dikembalikan").length, "Dikembalikan ke Operator"), stat(mine.filter((a) => a.status === "diekspor").length, "Telah diekspor")),
    ...(mine.length ? mine.map(kartuAjuan) : [h("p", { class: "kosong-info" }, "Belum ada ajuan ekspor dari Operator. Tombol Persetujuan Ekspor aktif setelah ada ajuan.")]),
  ];
}

function viewPertanyaan(d) {
  const rows = d.pert.filter((q) => q.dirjen === "SEMUA" || q.dirjen === sesi.dirjen);
  const op = adalah("operator");
  return [
    kepala("Pertanyaan Penilaian Mandiri", `Pertanyaan dasar bersifat tetap. Operator dapat menambah pertanyaan untuk Ditjen ${sesi.dirjen} atau semua Ditjen.`,
      op ? h("button", { class: "tombol", onclick: () => formPertanyaan(null, d) }, "+ Tambah pertanyaan") : null),
    h("div", { class: "tabel" }, h("table", {},
      h("thead", {}, h("tr", {}, h("th", {}, "Kode"), h("th", {}, "Pertanyaan"), h("th", {}, "Berlaku untuk"), h("th", {}, "Bukti"), h("th", {}, "Status"), op ? h("th", {}) : null)),
      h("tbody", {}, rows.map((q) => h("tr", { style: q.aktif ? "" : "opacity:.55" },
        h("td", {}, h("strong", {}, q.kode), h("div", { class: "sub" }, q.dasar ? "Dasar" : "Tambahan")),
        h("td", {}, h("div", { class: "judul" }, q.teks), h("div", { class: "sub" }, q.kategori)),
        h("td", {}, q.dasar ? "Semua sistem" : [`Risiko: ${q.risiko}`, h("br"), `Penilaian: ${{ keduanya: "awal & ulang", awal: "awal saja", ulang: "ulang saja" }[q.jenis]}`,
          q.teknologi ? [h("br"), `Teknologi: ${q.teknologi}…`] : null, h("br"), `Ditjen: ${q.dirjen === "SEMUA" ? "PRD & TPD" : q.dirjen}`]),
        h("td", {}, { tidak: "Tidak diminta", opsional: "Opsional", wajib: "Wajib" }[q.bukti]),
        h("td", {}, q.aktif ? "Aktif" : "Nonaktif"),
        op ? h("td", { class: "nw" }, q.dasar ? null : [
          h("button", { class: "tombol sekunder", onclick: () => formPertanyaan(q, d) }, "Ubah"), " ",
          h("button", { class: "tombol sekunder", onclick: async () => { await Store.put("pertanyaan", q.id, { ...q, aktif: !q.aktif }); render(); } }, q.aktif ? "Nonaktifkan" : "Aktifkan")]) : null))))),
  ];
}

function formPertanyaan(q, d) {
  const f = { teks: h("textarea", {}, q?.teks || ""), panduan: h("input", { type: "text", value: q?.panduan || "" }),
    kat: opsiSelect(KATEGORI_ETIKA, q?.kategori || "", "kt", "—"), bukti: opsiSelect([["tidak", "Tidak diminta"], ["opsional", "Opsional"], ["wajib", "Wajib"]], q?.bukti || "opsional", "bk"),
    risiko: opsiSelect([["semua", "Semua"], ["Tinggi", "Tinggi saja"], ["Rendah", "Rendah saja"]], q?.risiko || "semua", "rk"),
    jenis: opsiSelect([["keduanya", "Awal & ulang"], ["awal", "Awal saja"], ["ulang", "Ulang saja"]], q?.jenis || "keduanya", "jn"),
    tek: h("input", { type: "text", value: q?.teknologi || "", placeholder: "mis. Generative AI (kosongkan = semua)" }),
    dj: opsiSelect([[sesi.dirjen, `Ditjen ${sesi.dirjen} saja`], ["SEMUA", "PRD & TPD"]], q?.dirjen || sesi.dirjen, "dj") };
  const galat = h("div", { class: "galat" });
  $("#main").replaceChildren(
    kembali("Daftar pertanyaan", render),
    kepala((q ? "Ubah" : "Tambah") + " pertanyaan tambahan"),
    kartu(null, h("div", { class: "grid" }, bidang("Teks pertanyaan", f.teks, null, true), bidang("Panduan pengisian", f.panduan, "Petunjuk singkat di bawah pertanyaan.", true),
      bidang("Kategori nilai etika", f.kat), bidang("Bukti dukung (gambar)", f.bukti), bidang("Kategori risiko", f.risiko), bidang("Jenis penilaian", f.jenis),
      bidang("Hanya untuk jenis teknologi berawalan", f.tek), bidang("Ruang lingkup Ditjen", f.dj)), galat,
      h("div", { style: "margin-top:14px" }, h("button", { class: "tombol", onclick: async () => {
        if (f.teks.value.trim().length < 10) { galat.textContent = "Teks pertanyaan minimal 10 karakter."; return; }
        const n = d.pert.filter((x) => !x.dasar).length;
        const o = { ...(q || { id: "q-" + idBaru(), kode: "T" + (n + 1), dasar: false, aktif: true, urutan: 100 + n }),
          teks: f.teks.value.trim(), panduan: f.panduan.value.trim(), kategori: f.kat.value, bukti: f.bukti.value, risiko: f.risiko.value,
          jenis: f.jenis.value, teknologi: f.tek.value.trim(), dirjen: f.dj.value };
        await Store.put("pertanyaan", o.id, o);
        notif("Pertanyaan disimpan. Berlaku untuk penilaian baru; draft yang belum disampaikan menerimanya otomatis."); render();
      } }, "Simpan"))));
}

function viewPemantauan(d) {
  const rows = d.pen.filter((p) => p.status === "diekspor").sort((a, b) => (b.syncedAt || "").localeCompare(a.syncedAt || ""));
  return [kepala("Sistem Pemantauan Terpadu", "Simulasi: data penilaian yang telah diekspor setelah ajuan ekspor disetujui atasan (awal dan ulang)."),
    rows.length ? h("div", { class: "tabel" }, h("table", {},
      h("thead", {}, h("tr", {}, h("th", {}, "Diekspor"), h("th", {}, "Penyelenggara / Sistem"), h("th", {}, "Ditjen"), h("th", {}, "Risiko"), h("th", {}, "Jenis"), h("th", {}, "Sektor"))),
      h("tbody", {}, rows.map((p) => h("tr", { class: "klik", onclick: () => buka(p) }, h("td", { class: "nw" }, tglJam(p.syncedAt)),
        h("td", {}, h("div", { class: "judul" }, p.sistemNama), h("div", { class: "sub" }, p.orgNama)), h("td", {}, p.dirjen), h("td", {}, chip(p.risiko)),
        h("td", {}, chip(p.jenis, p.jenis === "awal" ? "Awal" : "Ulang #" + (p.nomor - 1))), h("td", {}, p.sektor)))))) : h("p", { class: "kosong-info" }, "Belum ada data tersinkron.")];
}

function viewPublik(d) {
  const valid = d.pen.filter(sah);
  const terbaru = new Map();
  valid.forEach((p) => { const x = terbaru.get(p.sistemId); if (!x || p.nomor > x.nomor) terbaru.set(p.sistemId, p); });
  const per = new Map();
  [...terbaru.values()].forEach((p) => { if (!per.has(p.orgNama)) per.set(p.orgNama, []); per.get(p.orgNama).push(p); });
  return [kepala("Pelaku Sektor yang telah menyampaikan Penilaian Mandiri KA",
    `${terbaru.size} sistem dari ${per.size} Pelaku Sektor telah tervalidasi. Hanya nama penyelenggara dan sistem yang dipublikasikan, bukan isi jawaban. (Data dummy untuk simulasi.)`),
    ...(per.size ? [...per.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([org, items]) => kartu(org,
      h("div", { class: "tabel", style: "margin:0" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Sistem KA"), h("th", {}, "Sektor"), h("th", {}, "Penilaian"), h("th", {}, "Tervalidasi"))),
        h("tbody", {}, items.map((p) => h("tr", {}, h("td", {}, p.sistemNama), h("td", {}, p.sektor), h("td", {}, p.jenis === "awal" ? "Awal" : "Ulang"), h("td", {}, tgl(p.validatedAt)))))))))
      : [h("p", { class: "kosong-info" }, "Belum ada data yang dipublikasikan.")])];
}

function viewPengaturan(d) {
  const inp = h("input", { type: "date", value: d.set.rpmBerlaku });
  return [kepala("Pengaturan", "Parameter yang memengaruhi perhitungan tenggat."),
    kartu(null, bidang("Tanggal RPM mulai berlaku", inp, `Dipakai untuk masa peralihan: sistem yang sudah dimanfaatkan sebelum RPM berlaku wajib menyampaikan penilaian paling lambat 6 bulan sejak tanggal ini (saat ini: ${d.set.rpmBerlaku ? tgl(tambahBulan(d.set.rpmBerlaku, 6)) : "-"}). Nilai awal hanyalah asumsi simulasi.`),
      h("div", { style: "margin-top:14px" }, h("button", { class: "tombol", onclick: async () => {
        if (!inp.value) return;
        await Store.put("pengaturan", "umum", { rpmBerlaku: inp.value });
        for (const p of d.pen.filter((x) => x.jenis === "awal" && x.praRpm && !x.submittedAt)) await Store.put("penilaian", p.id, { ...p, deadline: tambahBulan(inp.value, 6) });
        notif("Pengaturan disimpan."); render();
      } }, "Simpan")))];
}

const VIEWS = {
  sistem: viewSistemSaya, daftar: viewDaftar, antrean: viewAntrean, rekap: viewRekap, pertanyaan: viewPertanyaan,
  pemantauan: viewPemantauan, ekspor: (d) => (adalah("operator") ? viewEksporOperator(d) : viewEksporAtasan(d)), publik: viewPublik, pengaturan: viewPengaturan,
};

/* ---------- Mulai ---------- */

(async () => {
  await Store.init();
  if (sesi) renderShell(); else viewLogin();
})();
