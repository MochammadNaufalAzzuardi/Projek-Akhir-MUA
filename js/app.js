// Sesi pengguna aktif
let penggunaAktif = JSON.parse(localStorage.getItem(KUNCI_SESI));

// Helper ambil elemen HTML
const ambil = (id) => document.getElementById(id);

// Tampilkan halaman sesuai status login
function aturTampilanRole() {
  if (!penggunaAktif) {
    ambil("halaman-login").classList.remove("sembunyi");
    ambil("halaman-utama").classList.add("sembunyi");
    return;
  }

  ambil("halaman-login").classList.add("sembunyi");
  ambil("halaman-utama").classList.remove("sembunyi");
  ambil("label-role").textContent = penggunaAktif.role;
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

// Jalankan saat halaman dibuka
aturTampilanRole();
