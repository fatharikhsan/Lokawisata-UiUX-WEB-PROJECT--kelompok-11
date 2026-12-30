// JS/user.js
const $ = (id) => document.getElementById(id);

let destinasi = muatData(KUNCI.destinasi, dataAwalDestinasi());
let paketList = muatData(KUNCI.paket, dataAwalPaket());
let bookingList = muatData(KUNCI.booking, dataAwalBooking());
let pengguna = muatData(KUNCI.pengguna, []);

let kategoriAktif = "Semua";
let kataCari = "";
let indexPopuler = 0;
let destinasiDipilih = null;
let paketDipilih = null;

function muatUlangData() {
  destinasi = muatData(KUNCI.destinasi, dataAwalDestinasi());
  paketList = muatData(KUNCI.paket, dataAwalPaket());
  bookingList = muatData(KUNCI.booking, dataAwalBooking());
  pengguna = muatData(KUNCI.pengguna, []);
}

function ambilDaftarDestinasiPaket(paket) {
  if (Array.isArray(paket?.destinasiList)) return paket.destinasiList;
  if (Array.isArray(paket?.destinasi)) return paket.destinasi;
  if (typeof paket?.destinasi === "string" && paket.destinasi.trim()) {
    return paket.destinasi.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function tutupDialogAman(id) {
  const dlg = $(id);
  if (!dlg) return;
  if (typeof dlg.close === "function" && dlg.open) dlg.close();
  dlg.removeAttribute("open");
}

function bukaDialogAman(id) {
  const dlg = $(id);
  if (!dlg) return;
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}

// --- Navigasi Halaman & Sesi ---
function perbaruiNavbar() {
  const sesi = ambilSesi();
  const menuTamu = $("menu-tamu");
  const menuUser = $("menu-user");
  const linkAdmin = $("link-admin");
  const namaUser = $("nama-user");

  if (sesi) {
    if (menuTamu) menuTamu.hidden = true;
    if (menuUser) menuUser.hidden = false;
    if (namaUser) namaUser.textContent = sesi.nama || sesi.email || "Pengguna";
    if (linkAdmin) linkAdmin.hidden = !sesi.admin;
  } else {
    if (menuTamu) menuTamu.hidden = false;
    if (menuUser) menuUser.hidden = true;
    if (linkAdmin) linkAdmin.hidden = true;
  }
}

function parseHash() {
  const raw = window.location.hash || "#beranda";
  const [route, queryStr] = raw.split("?");
  const params = new URLSearchParams(queryStr || "");
  return { route: route || "#beranda", params };
}

function bukaHalamanDetail(idDestinasi) {
  sessionStorage.setItem("lw_detail_id", String(idDestinasi));
  window.location.hash = `#detail?id=${encodeURIComponent(idDestinasi)}`;
  tampilkanHalaman();
}

function tampilkanHalaman() {
  muatUlangData();
  perbaruiNavbar();

  const { route, params } = parseHash();
  const idTarget = route.replace("#", "") || "beranda";
  const daftarHalaman = document.querySelectorAll("main.halaman");

  let ditemukan = false;
  daftarHalaman.forEach((el) => {
    const aktif = el.id === idTarget;
    el.hidden = !aktif;
    el.classList.toggle("aktif", aktif);
    if (aktif) ditemukan = true;
  });

  if (!ditemukan) {
    const beranda = $("beranda");
    if (beranda) {
      beranda.hidden = false;
      beranda.classList.add("aktif");
    }
  }

  if (idTarget === "beranda") {
    renderPopuler();
    renderDestinasiBeranda();
    renderPaketUser();
  } else if (idTarget === "destinasi") {
    renderDaftarDestinasi();
  } else if (idTarget === "detail") {
    const idParam = params.get("id") || sessionStorage.getItem("lw_detail_id");
    renderDetailDestinasi(idParam);
  } else if (idTarget === "riwayat") {
    renderRiwayat();
  }
}

// --- Pembuat Kartu Destinasi (Beranda, Carousel, Halaman Destinasi) ---
function buatKartuDestinasi(d) {
  const kartu = buatElemen("article", "", "kartu");

  if (d.foto) {
    const img = buatElemen("img", "", "thumb-admin");
    img.src = d.foto;
    img.alt = d.nama;
    img.style.width = "100%";
    img.style.height = "160px";
    img.style.objectFit = "cover";
    img.style.borderRadius = "8px";
    img.onerror = () => img.remove();
    kartu.append(img);
  }

  const btn = buatElemen("button", "Pesan Tiket / Detail", "btn btn-gelap");
  btn.type = "button";
  btn.onclick = () => bukaHalamanDetail(d.id);

  kartu.append(
    buatElemen("h4", d.nama),
    buatElemen("p", `${d.lokasi} · ${d.kategori}`),
    buatElemen("p", rupiah(d.harga)),
    btn
  );
  return kartu;
}

function getDestinasiAktif() {
  return destinasi.filter((d) => !d.status || d.status === "Aktif");
}

function renderPopuler() {
  const wadah = $("daftar-populer");
  if (!wadah) return;
  const aktif = getDestinasiAktif();
  if (!aktif.length) {
    wadah.replaceChildren(buatElemen("p", "Belum ada destinasi populer."));
    return;
  }
  const jumlahTampil = Math.min(3, aktif.length);
  const item = [];
  for (let i = 0; i < jumlahTampil; i++) {
    item.push(aktif[(indexPopuler + i) % aktif.length]);
  }
  wadah.replaceChildren(...item.map(buatKartuDestinasi));
}

function renderDestinasiBeranda() {
  const wadah = $("daftar-destinasi-beranda");
  if (!wadah) return;

  const q = kataCari.trim().toLowerCase();
  const aktif = getDestinasiAktif().filter((d) =>
    !q || `${d.nama} ${d.lokasi} ${d.kategori}`.toLowerCase().includes(q)
  );

  if (!aktif.length) {
    wadah.replaceChildren(buatElemen("p", "Destinasi tidak ditemukan."));
    return;
  }
  wadah.replaceChildren(...aktif.map(buatKartuDestinasi));
}

function renderDaftarDestinasi() {
  const wadah = $("daftar-destinasi");
  if (!wadah) return;

  const q = kataCari.trim().toLowerCase();
  const data = getDestinasiAktif().filter((d) => {
    const cocokKat = kategoriAktif === "Semua" || d.kategori === kategoriAktif;
    const cocokCari = !q || `${d.nama} ${d.lokasi} ${d.kategori}`.toLowerCase().includes(q);
    return cocokKat && cocokCari;
  });

  if (!data.length) {
    wadah.replaceChildren(buatElemen("p", "Belum ada destinasi untuk filter ini."));
    return;
  }
  wadah.replaceChildren(...data.map(buatKartuDestinasi));
}

// --- Detail Destinasi & Pesan Tiket ---
function renderDetailDestinasi(idParam) {
  const aktif = getDestinasiAktif();
  const target =
    destinasi.find((d) => String(d.id) === String(idParam)) || aktif[0] || null;
  destinasiDipilih = target;

  if (!target) {
    if ($("detail-nama")) $("detail-nama").textContent = "Destinasi tidak ditemukan";
    return;
  }

  if ($("detail-nama")) $("detail-nama").textContent = target.nama;
  if ($("detail-deskripsi")) {
    $("detail-deskripsi").textContent =
      target.deskripsi || `${target.nama} berlokasi di ${target.lokasi} (${target.kategori}). Harga tiket ${rupiah(target.harga)} per orang.`;
  }

  const wadahFoto = $("detail-foto");
  if (wadahFoto) {
    if (target.foto) {
      const img = buatElemen("img");
      img.src = target.foto;
      img.alt = target.nama;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "cover";
      img.onerror = () => wadahFoto.replaceChildren("[ Gambar tidak dapat dimuat ]");
      wadahFoto.replaceChildren(img);
    } else {
      wadahFoto.replaceChildren("[ Belum ada gambar ]");
    }
  }

  const sumberEl = $("detail-sumber");
  if (sumberEl) {
    if (target.sumber) {
      sumberEl.href = target.sumber;
      sumberEl.hidden = false;
    } else {
      sumberEl.hidden = true;
    }
  }

  if ($("jumlah")) $("jumlah").value = 1;
  if ($("pesan-tiket")) $("pesan-tiket").textContent = "";
  hitungTotalTiket();
}

function hitungTotalTiket() {
  const totalEl = $("total");
  if (!totalEl || !destinasiDipilih) return;
  const qty = Math.max(1, Number($("jumlah")?.value || 1));
  totalEl.textContent = rupiah(Number(destinasiDipilih.harga || 0) * qty);
}

// --- Paket & Promo (Beranda User) ---
function renderPaketUser() {
  const wadah = $("daftar-paket");
  if (!wadah) return;

  const aktif = paketList.filter((p) => !p.status || p.status === "Aktif");
  if (!aktif.length) {
    wadah.replaceChildren(buatElemen("p", "Belum ada paket & promo aktif."));
    return;
  }

  wadah.replaceChildren(
    ...aktif.map((p) => {
      const kartu = buatElemen("article", "", "kartu");
      const daftarDest = ambilDaftarDestinasiPaket(p).join(", ") || "-";

      const btn = buatElemen("button", "Pilih & Pesan Paket", "btn btn-gelap");
      btn.type = "button";
      btn.onclick = () => bukaDialogPaketUser(p);

      kartu.append(
        buatElemen("h4", p.nama),
        buatElemen("p", `Kode: ${p.kode}`),
        buatElemen("p", `Destinasi: ${daftarDest}`),
        buatElemen("p", rupiah(p.harga)),
        btn
      );
      return kartu;
    })
  );
}

function bukaDialogPaketUser(p) {
  paketDipilih = p;
  if ($("judul-paket-user")) $("judul-paket-user").textContent = `Pesan ${p.nama}`;
  if ($("destinasi-paket-user")) {
    $("destinasi-paket-user").textContent = `Termasuk: ${ambilDaftarDestinasiPaket(p).join(", ") || "-"}`;
  }
  if ($("harga-paket-user")) $("harga-paket-user").textContent = rupiah(p.harga);
  if ($("jumlah-paket")) $("jumlah-paket").value = 1;
  if ($("pesan-paket-user")) $("pesan-paket-user").textContent = "";
  hitungTotalPaketUser();
  bukaDialogAman("dialog-paket-user");
}

function hitungTotalPaketUser() {
  if (!paketDipilih || !$("total-paket-user")) return;
  const qty = Math.max(1, Number($("jumlah-paket")?.value || 1));
  $("total-paket-user").textContent = rupiah(Number(paketDipilih.harga || 0) * qty);
}

// --- Riwayat Tiket Saya ---
function renderRiwayat() {
  const tbody = $("tabel-riwayat");
  if (!tbody) return;
  const sesi = ambilSesi();
  if (!sesi) {
    tbody.replaceChildren(
      buatElemen("tr")
    );
    return;
  }

  const emailUser = (sesi.email || "").toLowerCase();
  const milikUser = bookingList.filter(
    (b) => (b.email || "").toLowerCase() === emailUser
  );

  if (!milikUser.length) {
    const tr = buatElemen("tr");
    const td = buatElemen("td", "Belum ada tiket yang dipesan.");
    td.colSpan = 6;
    tr.append(td);
    tbody.replaceChildren(tr);
    return;
  }

  tbody.replaceChildren(
    ...milikUser.map((b) => {
      const tr = buatElemen("tr");
      tr.append(
        buatElemen("td", b.kode),
        buatElemen("td", b.destinasi),
        buatElemen("td", b.tanggal),
        buatElemen("td", b.jumlah),
        buatElemen("td", rupiah(b.total)),
        buatElemen("td", b.status)
      );
      return tr;
    })
  );
}

// --- Event Listeners ---
if ($("prev-populer")) {
  $("prev-populer").onclick = () => {
    const n = getDestinasiAktif().length;
    if (!n) return;
    indexPopuler = (indexPopuler - 1 + n) % n;
    renderPopuler();
  };
}

if ($("next-populer")) {
  $("next-populer").onclick = () => {
    const n = getDestinasiAktif().length;
    if (!n) return;
    indexPopuler = (indexPopuler + 1) % n;
    renderPopuler();
  };
}

if ($("form-cari")) {
  $("form-cari").onsubmit = (e) => {
    e.preventDefault();
    kataCari = ($("input-cari")?.value || "").trim();
    renderDestinasiBeranda();
    renderDaftarDestinasi();
  };
}

if ($("filter")) {
  $("filter").querySelectorAll("button[data-kategori]").forEach((btn) => {
    btn.onclick = () => {
      kategoriAktif = btn.dataset.kategori;
      $("filter").querySelectorAll("button").forEach((b) => {
        b.classList.toggle("btn-gelap", b === btn);
      });
      renderDaftarDestinasi();
    };
  });
}

if ($("jumlah")) $("jumlah").oninput = hitungTotalTiket;

if ($("form-pesan")) {
  $("form-pesan").onsubmit = (e) => {
    e.preventDefault();
    const sesi = ambilSesi();
    if (!sesi) {
      if ($("pesan-tiket")) $("pesan-tiket").textContent = "Silakan login terlebih dahulu untuk memesan tiket.";
      window.location.hash = "#login";
      return;
    }
    if (!destinasiDipilih) return;

    const jumlah = Math.max(1, Number($("jumlah")?.value || 1));
    const tanggal = $("tanggal")?.value;
    const total = Number(destinasiDipilih.harga || 0) * jumlah;

    bookingList.unshift({
      id: Date.now(),
      kode: "BKG-" + String(Date.now()).slice(-4),
      nama: sesi.nama || sesi.email,
      email: (sesi.email || "").toLowerCase(),
      destinasi: destinasiDipilih.nama,
      tanggal,
      jumlah,
      total,
      status: "Menunggu Konfirmasi",
    });
    simpanData(KUNCI.booking, bookingList);

    if ($("pesan-tiket")) {
      $("pesan-tiket").textContent = `Berhasil dipesan! Total ${rupiah(total)}. Cek menu Tiket Saya.`;
    }
    $("form-pesan").reset();
    if ($("jumlah")) $("jumlah").value = 1;
    hitungTotalTiket();
  };
}

if ($("jumlah-paket")) $("jumlah-paket").oninput = hitungTotalPaketUser;
if ($("btn-batal-paket-user")) {
  $("btn-batal-paket-user").onclick = () => tutupDialogAman("dialog-paket-user");
}

if ($("form-pesan-paket")) {
  $("form-pesan-paket").onsubmit = (e) => {
    e.preventDefault();
    const sesi = ambilSesi();
    if (!sesi) {
      tutupDialogAman("dialog-paket-user");
      window.location.hash = "#login";
      return;
    }
    if (!paketDipilih) return;

    const jumlah = Math.max(1, Number($("jumlah-paket")?.value || 1));
    const tanggal = $("tanggal-paket")?.value;
    const total = Number(paketDipilih.harga || 0) * jumlah;
    const daftarDest = ambilDaftarDestinasiPaket(paketDipilih).join(", ") || paketDipilih.nama;

    bookingList.unshift({
      id: Date.now(),
      kode: "PKT-" + String(Date.now()).slice(-4),
      nama: sesi.nama || sesi.email,
      email: (sesi.email || "").toLowerCase(),
      destinasi: `${paketDipilih.nama} (${daftarDest})`,
      tanggal,
      jumlah,
      total,
      status: "Menunggu Konfirmasi",
    });
    simpanData(KUNCI.booking, bookingList);
alertKustom(
  `Paket ${paketDipilih.nama} berhasil dipesan! Total ${rupiah(total)}.`,
  "Pemesanan Berhasil",
  "sukses"
  );
    tutupDialogAman("dialog-paket-user");
    window.location.hash = "#riwayat";
  };
}

// Login, Registrasi, Keluar
const formLogin = $("form-login") || document.querySelector("#login form");
if (formLogin) {
  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();

    const elEmail =
      $("login-email") ||
      formLogin.querySelector('input[type="email"], input[type="text"]');
    const elSandi =
      $("login-sandi") || formLogin.querySelector('input[type="password"]');
    const elPesan = $("pesan-login");

    const email = (elEmail?.value || "").trim().toLowerCase();
    const sandi = elSandi?.value || "";

    if (email === "admin@lokawisata.id" && sandi === "admin123") {
      simpanSesi({ nama: "Admin", email, admin: true });
      window.location.href = "admin.html";
      return;
    }

    const user = pengguna.find(
      (u) => (u.email || "").toLowerCase() === email && u.sandi === sandi
    );
    if (!user) {
      if (elPesan) elPesan.textContent = "Email atau kata sandi salah.";
      return;
    }

    if (elPesan) elPesan.textContent = "";
    simpanSesi({ nama: user.nama, email: user.email, admin: false });
    window.location.hash = "#beranda";
    tampilkanHalaman();
  });
}

if ($("form-registrasi")) {
  $("form-registrasi").onsubmit = (e) => {
    e.preventDefault();
    const nama = ($("reg-nama")?.value || "").trim();
    const email = ($("reg-email")?.value || "").trim().toLowerCase();
    const telepon = ($("reg-telepon")?.value || "").trim();
    const sandi = $("reg-sandi")?.value || "";
    const konfirmasi = $("reg-konfirmasi")?.value || "";

    if (sandi !== konfirmasi) {
      if ($("pesan-registrasi")) $("pesan-registrasi").textContent = "Konfirmasi kata sandi tidak cocok.";
      return;
    }
    if (pengguna.some((u) => (u.email || "").toLowerCase() === email)) {
      if ($("pesan-registrasi")) $("pesan-registrasi").textContent = "Email sudah terdaftar.";
      return;
    }

    pengguna.push({ id: Date.now(), nama, email, telepon, sandi });
    simpanData(KUNCI.pengguna, pengguna);
    simpanSesi({ nama, email, admin: false });
    window.location.hash = "#beranda";
    tampilkanHalaman();
  };
}

if ($("btn-keluar")) {
  $("btn-keluar").onclick = () => {
    simpanSesi(null);
    window.location.hash = "#beranda";
    tampilkanHalaman();
  };
}

if ($("lupa")) {
  $("lupa").onclick = () => alert("Untuk demo, hubungi admin@lokawisata.id untuk reset kata sandi.");
}

window.addEventListener("hashchange", tampilkanHalaman);
window.addEventListener("pageshow", tampilkanHalaman);
tampilkanHalaman();