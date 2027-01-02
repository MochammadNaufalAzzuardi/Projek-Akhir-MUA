// Data jadwal di memori
let daftarJadwal = ambilData(KUNCI_JADWAL);

// Ubah jam HH:MM jadi menit agar mudah dibandingkan
function keMenit(jam) {
  const [h, m] = jam.split(":").map(Number);
  return h * 60 + m;
}

// Cek apakah rentang jam bentrok di tanggal yang sama
function cekBentrok(tanggal, mulai, selesai, idKecuali) {
  const awalBaru = keMenit(mulai);
  const akhirBaru = keMenit(selesai);

  return daftarJadwal.find((j) => {
    if (j.id === idKecuali || j.tanggal !== tanggal) return false;
    const mulaiLama = j.jamMulai || j.jam || "07:00";
    const selesaiLama = j.jamSelesai || mulaiLama;
    return awalBaru < keMenit(selesaiLama) && akhirBaru > keMenit(mulaiLama);
  });
}

function classBadgeStatus(status) {
  if (status === "Lunas") return "badge-lunas";
  if (status === "DP") return "badge-dp";
  return "badge-belum";
}

// Tampilkan tabel jadwal klien
function tampilkanJadwal() {
  const kata = ambil("cari-jadwal").value.toLowerCase();
  const status = ambil("filter-status").value;
  const bulan = ambil("filter-bulan-jadwal").value;

  const hasil = daftarJadwal
    .filter((j) => {
      const cocokKata = j.klien.toLowerCase().includes(kata) || j.layanan.toLowerCase().includes(kata);
      const cocokStatus = status === "semua" || j.status === status;
      const cocokBulan = !bulan || j.tanggal.startsWith(bulan);
      return cocokKata && cocokStatus && cocokBulan;
    })
    .sort((a, b) => {
      const jamA = a.jamMulai || a.jam || "";
      const jamB = b.jamMulai || b.jam || "";
      return (a.tanggal + jamA).localeCompare(b.tanggal + jamB);
    });

  ambil("jumlah-jadwal").textContent = hasil.length;
  ambil("total-pemasukan-jadwal").textContent = formatRupiah(
    hasil.reduce((total, j) => total + Number(j.harga), 0)
  );
  ambil("jumlah-lunas").textContent = hasil.filter((j) => j.status === "Lunas").length;

  ambil("kosong-jadwal").classList.toggle("sembunyi", hasil.length > 0);
  ambil("tabel-jadwal").innerHTML = hasil
    .map((j) => {
      const mulai = j.jamMulai || j.jam || "-";
      const selesai = j.jamSelesai || "-";
      return `
      <tr>
        <td>${j.tanggal}<br><small>${mulai} - ${selesai}</small></td>
        <td>${j.klien}${j.deskripsi ? `<br><small>${j.deskripsi}</small>` : ""}</td>
        <td>${j.layanan}</td>
        <td>${j.lokasi || "-"}</td>
        <td>${formatRupiah(j.harga)}</td>
        <td><span class="badge ${classBadgeStatus(j.status)}">${j.status}</span></td>
        <td>
          <button class="tombol tombol-kecil tombol-garis" onclick="editJadwal('${j.id}')">Edit</button>
          <button class="tombol tombol-kecil tombol-merah" onclick="hapusJadwal('${j.id}')">Hapus</button>
        </td>
      </tr>`;
    })
    .join("");
}

function editJadwal(id) {
  const j = daftarJadwal.find((item) => item.id === id);
  if (!j) return;
  ambil("judul-modal-jadwal").textContent = "Edit Jadwal";
  ambil("id-jadwal").value = j.id;
  ambil("nama-klien").value = j.klien;
  ambil("layanan-jadwal").value = j.layanan;
  ambil("tanggal-jadwal").value = j.tanggal;
  ambil("jam-mulai").value = j.jamMulai || j.jam || "07:00";
  ambil("jam-selesai").value = j.jamSelesai || "10:00";
  ambil("lokasi-jadwal").value = j.lokasi;
  ambil("harga-jadwal").value = j.harga;
  ambil("status-jadwal").value = j.status;
  ambil("deskripsi-jadwal").value = j.deskripsi || "";
  ambil("peringatan-bentrok").classList.add("sembunyi");
  ambil("modal-jadwal").classList.remove("sembunyi");
}

function hapusJadwal(id) {
  if (!confirm("Hapus jadwal ini?")) return;
  daftarJadwal = daftarJadwal.filter((j) => j.id !== id);
  simpanData(KUNCI_JADWAL, daftarJadwal);
  tampilkanJadwal();
}

// Event modal dan filter jadwal
ambil("tombol-tambah-jadwal").addEventListener("click", () => {
  ambil("judul-modal-jadwal").textContent = "Tambah Jadwal";
  ambil("form-jadwal").reset();
  ambil("id-jadwal").value = "";
  ambil("tanggal-jadwal").value = hariIni();
  ambil("jam-mulai").value = "07:00";
  ambil("jam-selesai").value = "10:00";
  ambil("peringatan-bentrok").classList.add("sembunyi");
  ambil("modal-jadwal").classList.remove("sembunyi");
});

ambil("batal-jadwal").addEventListener("click", () => {
  ambil("modal-jadwal").classList.add("sembunyi");
});

ambil("form-jadwal").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = ambil("id-jadwal").value;
  const tanggal = ambil("tanggal-jadwal").value;
  const jamMulai = ambil("jam-mulai").value;
  const jamSelesai = ambil("jam-selesai").value;

  if (keMenit(jamSelesai) <= keMenit(jamMulai)) {
    ambil("peringatan-bentrok").textContent = "Jam selesai harus lebih akhir dari jam mulai.";
    ambil("peringatan-bentrok").classList.remove("sembunyi");
    return;
  }

  const bentrok = cekBentrok(tanggal, jamMulai, jamSelesai, id);
  if (bentrok) {
    ambil("peringatan-bentrok").textContent =
      `Bentrok dengan jadwal ${bentrok.klien} (${bentrok.jamMulai} - ${bentrok.jamSelesai}).`;
    ambil("peringatan-bentrok").classList.remove("sembunyi");
    return;
  }

  const dataBaru = {
    id: id || buatId(),
    klien: ambil("nama-klien").value.trim(),
    layanan: ambil("layanan-jadwal").value.trim(),
    tanggal,
    jamMulai,
    jamSelesai,
    lokasi: ambil("lokasi-jadwal").value.trim(),
    harga: Number(ambil("harga-jadwal").value),
    status: ambil("status-jadwal").value,
    deskripsi: ambil("deskripsi-jadwal").value.trim(),
  };

  if (id) {
    daftarJadwal = daftarJadwal.map((j) => (j.id === id ? dataBaru : j));
  } else {
    daftarJadwal.push(dataBaru);
  }

  simpanData(KUNCI_JADWAL, daftarJadwal);
  ambil("modal-jadwal").classList.add("sembunyi");
  tampilkanJadwal();
});

ambil("cari-jadwal").addEventListener("input", tampilkanJadwal);
ambil("filter-status").addEventListener("change", tampilkanJadwal);
ambil("filter-bulan-jadwal").addEventListener("change", tampilkanJadwal);
