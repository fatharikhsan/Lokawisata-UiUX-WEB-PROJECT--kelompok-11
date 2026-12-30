const $ = (id) => document.getElementById(id);

const sesi = ambilSesi();
if (!sesi?.admin) {
  window.location.href = "index.html#login";
}

let destinasi = muatData(KUNCI.destinasi, dataAwalDestinasi());
let paketList = muatData(KUNCI.paket, dataAwalPaket());
let bookingList = muatData(KUNCI.booking, dataAwalBooking());
let pengguna = muatData(KUNCI.pengguna, []);
let totalDieditManual = false;

let tabAktif = "destinasi";
let idEdit = { destinasi: null, paket: null, booking: null };
let fotoDraft = "";
let sumberDraft = "";

function simpanSemua() {
  simpanData(KUNCI.destinasi, destinasi);
  simpanData(KUNCI.paket, paketList);
  simpanData(KUNCI.booking, bookingList);
  simpanData(KUNCI.pengguna, pengguna);
}

function simpanSemuaAman() {
  try {
    simpanSemua();
    return true;
  } catch {
    alert("Penyimpanan localStorage penuh. Gunakan gambar lebih kecil atau URL/path lokal.");
    return false;
  }
}

function bacaFileTerompres(file, maxLebar = 800, kualitas = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const skala = Math.min(1, maxLebar / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * skala));
        canvas.height = Math.max(1, Math.round(img.height * skala));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", kualitas));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderPreviewFoto(src, nama = "Preview") {
  const kotak = $("d-preview");
  if (!src) {
    kotak.replaceChildren("[ Belum ada gambar ]");
    return;
  }
  const img = buatElemen("img");
  img.alt = nama;
  img.src = src;
  img.onerror = () => kotak.replaceChildren("[ Gambar tidak dapat dimuat ]");
  kotak.replaceChildren(img);
}

function isiSelectDestinasi(selectEl, nilaiTerpilih) {
  selectEl.replaceChildren(
    ...destinasi.map((d) => {
      const opt = buatElemen("option", d.nama);
      opt.value = d.nama;
      return opt;
    })
  );
  if (nilaiTerpilih) selectEl.value = nilaiTerpilih;
}

function renderDestinasi() {
  const q = ($("cari-destinasi-admin").value || "").trim().toLowerCase();
  const data = destinasi.filter((d) =>
    `${d.nama} ${d.lokasi} ${d.kategori} ${d.status}`.toLowerCase().includes(q)
  );
  $("tabel-destinasi-admin").replaceChildren(
    ...data.map((d) => {
      const tr = buatElemen("tr");

      const tdFoto = buatElemen("td");
      if (d.foto) {
        const img = buatElemen("img", "", "thumb-admin");
        img.alt = d.nama;
        img.src = d.foto;
        img.onerror = () => img.replaceWith(buatElemen("span", "-"));
        tdFoto.append(img);
      } else {
        tdFoto.textContent = "-";
      }

      const aksi = buatElemen("td");
      const btnEdit = buatElemen("button", "Edit", "tautan");
      const btnHapus = buatElemen("button", "Hapus", "tautan");
      btnEdit.type = "button";
      btnHapus.type = "button";
      btnEdit.onclick = () => bukaDialogDestinasi(d);
      btnHapus.onclick = () => {
        if (!confirm("Hapus destinasi " + d.nama + "?")) return;
        destinasi = destinasi.filter((x) => x.id !== d.id);
        simpanSemuaAman();
        tampilkanAdmin();
      };
      aksi.append(btnEdit, " · ", btnHapus);

      tr.append(
        tdFoto,
        buatElemen("td", d.nama),
        buatElemen("td", d.lokasi),
        buatElemen("td", d.kategori),
        buatElemen("td", rupiah(d.harga)),
        buatElemen("td", d.status),
        aksi
      );
      return tr;
    })
  );
}

function renderPaket() {
  const q = ($("cari-paket-admin").value || "").trim().toLowerCase();
  const data = paketList.filter((p) =>
    `${p.kode} ${p.nama} ${ambilDaftarDestinasiPaket(p).join(" ")} ${p.status}`
      .toLowerCase()
      .includes(q)
  );
  $("tabel-paket-admin").replaceChildren(
    ...data.map((p) => {
      const tr = buatElemen("tr");
      const aksi = buatElemen("td");
      const btnEdit = buatElemen("button", "Edit", "tautan");
      const btnHapus = buatElemen("button", "Hapus", "tautan");
      btnEdit.type = "button";
      btnHapus.type = "button";
      btnEdit.onclick = () => bukaDialogPaket(p);
      btnHapus.onclick = () => {
        if (!confirm("Hapus paket " + p.nama + "?")) return;
        paketList = paketList.filter((x) => x.id !== p.id);
        simpanSemuaAman();
        tampilkanAdmin();
      };
      aksi.append(btnEdit, " · ", btnHapus);

      const daftarDest = ambilDaftarDestinasiPaket(p).join(", ") || "-";

      tr.append(
        buatElemen("td", p.kode),
        buatElemen("td", p.nama),
        buatElemen("td", daftarDest),
        buatElemen("td", rupiah(p.harga)),
        buatElemen("td", p.status),
        aksi
      );
      return tr;
    })
  );
}

function renderBooking() {
  const q = ($("cari-booking-admin").value || "").trim().toLowerCase();
  const data = bookingList.filter((b) =>
    `${b.kode} ${b.nama} ${b.destinasi} ${b.status}`.toLowerCase().includes(q)
  );
  $("tabel-booking-admin").replaceChildren(
    ...data.map((b) => {
      const tr = buatElemen("tr");
      const aksi = buatElemen("td");
      const btnEdit = buatElemen("button", "Edit", "tautan");
      const btnHapus = buatElemen("button", "Hapus", "tautan");
      btnEdit.type = "button";
      btnHapus.type = "button";
      btnEdit.onclick = () => bukaDialogBooking(b);
      btnHapus.onclick = () => {
        if (!confirm("Hapus booking " + b.kode + "?")) return;
        bookingList = bookingList.filter((x) => x.id !== b.id);
        simpanSemuaAman();
        tampilkanAdmin();
      };

      const parts = [btnEdit, " · ", btnHapus];
      if (b.status === "Menunggu Konfirmasi") {
        const btnKonfirmasi = buatElemen("button", "Konfirmasi", "tautan");
        btnKonfirmasi.type = "button";
        btnKonfirmasi.onclick = () => {
          b.status = "Terkonfirmasi";
          simpanSemuaAman();
          tampilkanAdmin();
        };
        parts.unshift(btnKonfirmasi, " · ");
      }
      aksi.append(...parts);

      tr.append(
        buatElemen("td", b.kode),
        buatElemen("td", b.nama),
        buatElemen("td", b.destinasi),
        buatElemen("td", b.tanggal),
        buatElemen("td", b.jumlah),
        buatElemen("td", rupiah(b.total)),
        buatElemen("td", b.status),
        aksi
      );
      return tr;
    })
  );
}

function tampilkanAdmin() {
  const totalTiket = bookingList.reduce((acc, item) => acc + Number(item.jumlah || 0), 0);
  $("stat-destinasi").textContent = destinasi.length;
  $("stat-tiket").textContent = totalTiket;
  $("stat-pengguna").textContent = pengguna.length;

  renderDestinasi();
  renderPaket();
  renderBooking();
}

function pilihTab(namaTab) {
  tabAktif = namaTab;
  document.querySelectorAll(".tab-admin").forEach((sec) => {
    sec.hidden = sec.id !== "tab-" + namaTab;
  });
  document.querySelectorAll(".menu-admin").forEach((btn) => {
    btn.classList.toggle("aktif-menu", btn.dataset.tab === namaTab);
  });
}

document.querySelectorAll(".menu-admin").forEach((btn) => {
  btn.onclick = () => pilihTab(btn.dataset.tab);
});

$("cari-destinasi-admin").oninput = renderDestinasi;
$("cari-paket-admin").oninput = renderPaket;
$("cari-booking-admin").oninput = renderBooking;

$("btn-reset-demo").onclick = () => {
  if (!confirm("Kembalikan semua data ke data awal demo?")) return;
  destinasi = dataAwalDestinasi();
  paketList = dataAwalPaket();
  bookingList = dataAwalBooking();
  pengguna = [];
  simpanSemuaAman();
  tampilkanAdmin();
};

$("admin-keluar").onclick = () => {
  simpanSesi(null);
  window.location.href = "index.html#beranda";
};

// CRUD 1: Destinasi + Gambar
function bukaDialogDestinasi(d) {
  idEdit.destinasi = d ? d.id : null;
  $("form-destinasi").reset();
  $("judul-dialog-destinasi").textContent = d ? "Edit Destinasi" : "Tambah Destinasi";
  fotoDraft = d?.foto || "";
  sumberDraft = d?.sumber || "";

  if (d) {
    for (const k of ["nama", "lokasi", "kategori", "harga", "status"]) $("d-" + k).value = d[k];
    $("d-foto-url").value = d.foto && !d.foto.startsWith("data:") ? d.foto : "";
  } else {
    $("d-foto-url").value = "";
  }
  renderPreviewFoto(fotoDraft, d?.nama || "Preview");
  $("dialog-destinasi").showModal();
}

$("d-foto-file").onchange = async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    fotoDraft = await bacaFileTerompres(file);
    sumberDraft = "";
    $("d-foto-url").value = "";
    renderPreviewFoto(fotoDraft, file.name);
  } catch {
    alert("Gagal membaca file gambar.");
  }
};

$("d-foto-url").oninput = () => {
  const url = $("d-foto-url").value.trim();
  if (url) {
    fotoDraft = url;
    sumberDraft = url.startsWith("http") ? url : "";
    renderPreviewFoto(fotoDraft, "URL Gambar");
  } else if (!idEdit.destinasi) {
    fotoDraft = "";
    sumberDraft = "";
    renderPreviewFoto("");
  }
};

$("btn-tambah-destinasi").onclick = () => bukaDialogDestinasi(null);
$("btn-batal-destinasi").onclick = () => $("dialog-destinasi").close();

$("form-destinasi").onsubmit = (e) => {
  e.preventDefault();
  const urlInput = $("d-foto-url").value.trim();
  const fotoFinal = urlInput || fotoDraft || "";
  const data = {
    nama: $("d-nama").value.trim(),
    lokasi: $("d-lokasi").value.trim(),
    kategori: $("d-kategori").value,
    harga: Number($("d-harga").value),
    status: $("d-status").value,
    foto: fotoFinal,
    sumber: urlInput.startsWith("http")
      ? urlInput
      : fotoFinal.startsWith("data:")
        ? ""
        : sumberDraft,
  };
  if (idEdit.destinasi) {
    const target = destinasi.find((d) => d.id === idEdit.destinasi);
    if (target) Object.assign(target, data);
  } else {
    destinasi.push({ id: Date.now(), ...data });
  }
  if (!simpanSemuaAman()) return;
  $("dialog-destinasi").close();
  tampilkanAdmin();
};

// CRUD 2: Paket & Promo
function ambilDaftarDestinasiPaket(paket) {
  if (Array.isArray(paket?.destinasiList)) return paket.destinasiList;
  if (Array.isArray(paket?.destinasi)) return paket.destinasi;
  if (typeof paket?.destinasi === "string" && paket.destinasi.trim()) {
    return paket.destinasi.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function renderCheckboxDestinasiPaket(terpilih = []) {
  const wadah = $("p-destinasi-list");
  if (!wadah) return;

  const setTerpilih = new Set(terpilih);
  wadah.replaceChildren(
    ...destinasi.map((d) => {
      const label = buatElemen("label", "", "d-flex align-items-center gap-2 m-0");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.name = "p-destinasi-item";
      cb.value = d.nama;
      cb.checked = setTerpilih.has(d.nama);
      label.append(cb, buatElemen("span", d.nama));
      return label;
    })
  );
}

function tutupDialogAman(id) {
  const dlg = $(id);
  if (!dlg) return;
  if (typeof dlg.close === "function" && dlg.open) dlg.close();
  dlg.removeAttribute("open");
}

function bukaDialogPaket(p) {
  idEdit.paket = p ? p.id : null;
  const form = $("form-paket");
  if (form) form.reset();

  if ($("judul-dialog-paket")) {
    $("judul-dialog-paket").textContent = p ? "Edit Paket / Promo" : "Tambah Paket / Promo";
  }

  const awalTerpilih = p
    ? ambilDaftarDestinasiPaket(p)
    : destinasi[0]
      ? [destinasi[0].nama]
      : [];
  renderCheckboxDestinasiPaket(awalTerpilih);

  if (p) {
    if ($("p-kode")) $("p-kode").value = p.kode || "";
    if ($("p-nama")) $("p-nama").value = p.nama || "";
    if ($("p-harga")) $("p-harga").value = p.harga ?? 0;
    if ($("p-status")) $("p-status").value = p.status || "Aktif";
  }

  const dlg = $("dialog-paket");
  if (!dlg) return;
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}

const btnTambahPaket = $("btn-tambah-paket");
if (btnTambahPaket) {
  btnTambahPaket.onclick = () => bukaDialogPaket(null);
}

const btnBatalPaket = $("btn-batal-paket");
if (btnBatalPaket) {
  btnBatalPaket.onclick = () => tutupDialogAman("dialog-paket");
}

const formPaket = $("form-paket");
if (formPaket) {
  formPaket.onsubmit = (e) => {
    e.preventDefault();
    const dipilih = Array.from(
      document.querySelectorAll('#p-destinasi-list input[type="checkbox"]:checked')
    ).map((el) => el.value);

    if (!dipilih.length) {
      alert("Pilih minimal 1 destinasi untuk paket ini.");
      return;
    }

    const harga = Number($("p-harga")?.value);
    if (Number.isNaN(harga) || harga < 0) {
      alert("Harga paket harus berupa angka >= 0.");
      return;
    }

    const data = {
      kode: ($("p-kode")?.value || "").trim().toUpperCase(),
      nama: ($("p-nama")?.value || "").trim(),
      destinasi: dipilih.join(", "),
      destinasiList: dipilih,
      harga,
      status: $("p-status")?.value || "Aktif",
    };

    if (!data.kode || !data.nama) {
      alert("Kode dan nama paket wajib diisi.");
      return;
    }

    if (idEdit.paket) {
      const target = paketList.find((x) => x.id === idEdit.paket);
      if (!target) {
        alert("Data paket yang diedit tidak ditemukan.");
        return;
      }
      Object.assign(target, data);
    } else {
      paketList.push({ id: Date.now(), ...data });
    }

    if (!simpanSemuaAman()) return;
    tutupDialogAman("dialog-paket");
    tampilkanAdmin();
  };
}

// CRUD 3: Booking / Event
function bukaDialogBooking(b) {
  idEdit.booking = b ? b.id : null;
  $("form-booking").reset();
  isiSelectDestinasi($("b-destinasi"), b ? b.destinasi : destinasi[0]?.nama);
  totalDieditManual = Boolean(b);
  $("judul-dialog-booking").textContent = b ? "Edit Booking / Event" : "Tambah Booking / Event";
  if (b) {
    $("b-nama").value = b.nama;
    $("b-email").value = b.email || "";
    $("b-destinasi").value = b.destinasi;
    $("b-tanggal").value = b.tanggal;
    $("b-jumlah").value = b.jumlah;
    $("b-total").value = b.total;
    $("b-status").value = b.status;
  } else {
    $("b-jumlah").value = 1;
    hitungOtomatisTotalBooking();
  }
  $("dialog-booking").showModal();
}

$("btn-tambah-booking").onclick = () => bukaDialogBooking(null);
$("btn-batal-booking").onclick = () => $("dialog-booking").close();

$("form-booking").onsubmit = (e) => {
  e.preventDefault();
  const data = {
    nama: $("b-nama").value.trim(),
    email: $("b-email").value.trim().toLowerCase(),
    destinasi: $("b-destinasi").value,
    tanggal: $("b-tanggal").value,
    jumlah: Number($("b-jumlah").value),
    total: Number($("b-total").value),
    status: $("b-status").value,
  };
  if (idEdit.booking) {
    Object.assign(bookingList.find((x) => x.id === idEdit.booking), data);
  } else {
    bookingList.unshift({
      id: Date.now(),
      kode: "BKG-" + String(Date.now()).slice(-4),
      ...data,
    });
  }
  simpanSemuaAman();
  $("dialog-booking").close();
  tampilkanAdmin();
};

function bukaDialogAman(id) {
  const dlg = $(id);
  if (!dlg) {
    console.warn("Dialog tidak ditemukan:", id);
    return;
  }
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}

function hitungOtomatisTotalBooking() {
  if (totalDieditManual) return;
  const namaDest = $("b-destinasi").value;
  const jumlah = Math.max(1, Number($("b-jumlah").value || 1));
  const target = destinasi.find((d) => d.nama === namaDest);
  if (target) {
    $("b-total").value = Number(target.harga || 0) * jumlah;
  }
}

$("b-destinasi").onchange = hitungOtomatisTotalBooking;
$("b-jumlah").oninput = hitungOtomatisTotalBooking;
$("b-total").oninput = () => {
  totalDieditManual = true;
};

pilihTab(tabAktif);
tampilkanAdmin();