const KUNCI = {
  destinasi: "sim_wisata_destinasi_v1",
  paket: "sim_wisata_paket_v1",
  booking: "sim_wisata_booking_v1",
  pengguna: "sim_wisata_pengguna_v1",
  sesi: "sim_wisata_sesi_v1",
};

const rupiah = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

const commons = (file) =>
  "https://commons.wikimedia.org/wiki/Special:FilePath/" +
  encodeURIComponent(file) +
  "?width=800";

const sumber = (file) =>
  "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file);

function buatDestinasi(id, nama, lokasi, kategori, harga, file) {
  return {
    id,
    nama,
    lokasi,
    kategori,
    harga,
    status: "Aktif",
    foto: commons(file),
    sumber: sumber(file),
  };
}

function dataAwalDestinasi() {
  return [
    buatDestinasi(1, "Kebun Binatang Ragunan", "Jakarta Selatan", "Alam", 4000, "Ragunan zoo Jakarta Indonesia.jpg"),
    buatDestinasi(2, "Museum Bayt Al-Qur\u2019an", "TMII, Jakarta Timur", "Budaya", 10000, "M Bayt Al-Qur\u2019an dan Museum Istiqlal 1.jpg"),
    buatDestinasi(3, "Gunung Bromo", "Jawa Timur", "Alam", 35000, "Mount Bromo at sunrise, showing its volcanoes and Mount Semeru (background).jpg"),
    buatDestinasi(4, "Candi Borobudur", "Magelang", "Budaya", 50000, "Borobudur-Temple-Park Indonesia Stupas-of-Borobudur-03.jpg"),
    buatDestinasi(5, "Wisata Sate Ayam", "Jawa", "Kuliner", 15000, "Chicken satay on banana leaf in Java.jpg"),
    buatDestinasi(6, "Wisata Jajan Pasar", "Jakarta", "Kuliner", 10000, "Jajan Pasar in Jakarta edit.JPG"),
  ];
}

function dataAwalPaket() {
  return [
    { id: 101, kode: "PKT-REG", nama: "Tiket Masuk Reguler", destinasi: "Kebun Binatang Ragunan", harga: 4000, status: "Aktif" },
    { id: 102, kode: "PKT-SUNRISE", nama: "Paket Sunrise & Jeep", destinasi: "Gunung Bromo", harga: 120000, status: "Aktif" },
    { id: 103, kode: "PKT-KULINER", nama: "Promo Paket Kuliner Hemat", destinasi: "Wisata Jajan Pasar", harga: 25000, status: "Aktif" },
  ];
}

function dataAwalBooking() {
  return [
    {
      id: 201,
      kode: "BKG-1001",
      nama: "Budi Santoso",
      email: "budi@contoh.com",
      destinasi: "Candi Borobudur",
      tanggal: "2026-12-20",
      jumlah: 2,
      total: 100000,
      status: "Terkonfirmasi",
    },
    {
      id: 202,
      kode: "BKG-1002",
      nama: "Siti Aminah",
      email: "siti@contoh.com",
      destinasi: "Gunung Bromo",
      tanggal: "2026-12-22",
      jumlah: 3,
      total: 105000,
      status: "Menunggu Konfirmasi",
    },
  ];
}

function muatData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function simpanData(key, nilai) {
  localStorage.setItem(key, JSON.stringify(nilai));
}

function ambilSesi() {
  return muatData(KUNCI.sesi, null);
}

function simpanSesi(user) {
  if (user) simpanData(KUNCI.sesi, user);
  else localStorage.removeItem(KUNCI.sesi);
}

function buatElemen(tag, teks, kelas) {
  const e = document.createElement(tag);
  if (teks !== undefined && teks !== null) e.textContent = teks;
  if (kelas) e.className = kelas;
  return e;
}