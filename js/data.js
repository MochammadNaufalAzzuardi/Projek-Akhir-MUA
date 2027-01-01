// Daftar akun login sederhana
const daftarAkun = [
  { username: "owner", password: "owner123", role: "Owner" },
  { username: "admin", password: "admin123", role: "Admin" },
];

// Kunci penyimpanan di localStorage
const KUNCI_JADWAL = "mua_jadwal_simple";
const KUNCI_SESI = "mua_sesi_simple";

// Ambil data dari localStorage
function ambilData(kunci) {
  const teks = localStorage.getItem(kunci);
  return teks ? JSON.parse(teks) : [];
}

// Simpan data ke localStorage
function simpanData(kunci, data) {
  localStorage.setItem(kunci, JSON.stringify(data));
}

// Format angka ke Rupiah
function formatRupiah(angka) {
  return "Rp " + (Number(angka) || 0).toLocaleString("id-ID");
}

// Buat ID unik sederhana
function buatId() {
  return Date.now().toString();
}

// Ambil bulan ini (YYYY-MM)
function bulanIni() {
  const sekarang = new Date();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  return `${sekarang.getFullYear()}-${bulan}`;
}

// Ambil tanggal hari ini (YYYY-MM-DD)
function hariIni() {
  const sekarang = new Date();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const tanggal = String(sekarang.getDate()).padStart(2, "0");
  return `${sekarang.getFullYear()}-${bulan}-${tanggal}`;
}
