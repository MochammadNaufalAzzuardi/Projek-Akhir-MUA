// Sesi pengguna aktif
let penggunaAktif = JSON.parse(localStorage.getItem(KUNCI_SESI));

// Helper ambil elemen HTML
const ambil = (id) => document.getElementById(id);

// Tampilkan halaman sesuai status login & role
function aturTampilanRole() {
  if (!penggunaAktif) {
    ambil("halaman-login").classList.remove("sembunyi");
    ambil("halaman-utama").classList.add("sembunyi");
    return;
  }

  ambil("halaman-login").classList.add("sembunyi");
  ambil("halaman-utama").classList.remove("sembunyi");
  ambil("label-role").textContent = penggunaAktif.role;

  // Sembunyikan menu & tab khusus Owner jika yang login adalah Admin
  const adalahOwner = penggunaAktif.role === "Owner";
  document.querySelectorAll(".khusus-owner").forEach((el) => {
    el.classList.toggle("sembunyi", !adalahOwner);
  });

  bukaTab("jadwal");
}

// Ganti tab aktif & batasi akses role
function bukaTab(namaTab) {
  if ((namaTab === "pengeluaran" || namaTab === "rekap") && penggunaAktif.role !== "Owner") {
    return;
  }

  document.querySelectorAll(".panel-tab").forEach((el) => {
    el.classList.toggle("aktif", el.id === "tab-" + namaTab);
  });
  document.querySelectorAll(".item-menu").forEach((btn) => {
    btn.classList.toggle("aktif", btn.dataset.tab === namaTab);
  });

  const judul = {
    jadwal: "Jadwal Klien",
    histori: "Histori Jadwal",
    pengeluaran: "Pengeluaran",
    rekap: "Rekap Bulanan",
  };
  ambil("judul-halaman").textContent = judul[namaTab];
  ambil("tombol-tambah-jadwal").classList.toggle("sembunyi", namaTab !== "jadwal");

  if (typeof tampilkanJadwal === "function") tampilkanJadwal();
}

// Event login
ambil("form-login").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = ambil("input-user").value.trim().toLowerCase();
  const pass = ambil("input-pass").value;

  const cocok = daftarAkun.find((a) => a.username === user && a.password === pass);
  if (!cocok) {
    ambil("pesan-error").textContent = "Username atau password salah.";
    ambil("pesan-error").classList.remove("sembunyi");
    return;
  }

  penggunaAktif = { username: cocok.username, role: cocok.role };
  localStorage.setItem(KUNCI_SESI, JSON.stringify(penggunaAktif));
  ambil("pesan-error").classList.add("sembunyi");
  ambil("form-login").reset();
  aturTampilanRole();
});

// Event logout
ambil("tombol-keluar").addEventListener("click", () => {
  penggunaAktif = null;
  localStorage.removeItem(KUNCI_SESI);
  aturTampilanRole();
});

// Event klik menu tab
document.querySelectorAll(".item-menu").forEach((btn) => {
  btn.addEventListener("click", () => bukaTab(btn.dataset.tab));
});

// Jalankan saat halaman selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
  ambil("filter-bulan-jadwal").value = bulanIni();
  aturTampilanRole();
});
