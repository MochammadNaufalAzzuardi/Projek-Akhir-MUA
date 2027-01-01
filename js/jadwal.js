// Data jadwal di memori
let daftarJadwal = ambilData(KUNCI_JADWAL);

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
    .sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));

  ambil("jumlah-jadwal").textContent = hasil.length;
  ambil("total-pemasukan-jadwal").textContent = formatRupiah(
    hasil.reduce((total, j) => total + Number(j.harga), 0)
  );
  ambil("jumlah-lunas").textContent = hasil.filter((j) => j.status === "Lunas").length;

  ambil("kosong-jadwal").classList.toggle("sembunyi", hasil.length > 0);
  ambil("tabel-jadwal").innerHTML = hasil
    .map(
      (j) => `
      <tr>
        <td>${j.tanggal}<br><small>${j.jam}</small></td>
        <td>${j.klien}</td>
        <td>${j.layanan}</td>
        <td>${j.lokasi || "-"}</td>
        <td>${formatRupiah(j.harga)}</td>
        <td><span class="badge ${classBadgeStatus(j.status)}">${j.status}</span></td>
        <td>
          <button class="tombol tombol-kecil tombol-garis" onclick="editJadwal('${j.id}')">Edit</button>
          <button class="tombol tombol-kecil tombol-merah" onclick="hapusJadwal('${j.id}')">Hapus</button>
        </td>
      </tr>`
    )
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
  ambil("jam-jadwal").value = j.jam;
  ambil("lokasi-jadwal").value = j.lokasi;
  ambil("harga-jadwal").value = j.harga;
  ambil("status-jadwal").value = j.status;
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
  ambil("jam-jadwal").value = "07:00";
  ambil("modal-jadwal").classList.remove("sembunyi");
});

ambil("batal-jadwal").addEventListener("click", () => {
  ambil("modal-jadwal").classList.add("sembunyi");
});

ambil("form-jadwal").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = ambil("id-jadwal").value;

  const dataBaru = {
    id: id || buatId(),
    klien: ambil("nama-klien").value.trim(),
    layanan: ambil("layanan-jadwal").value.trim(),
    tanggal: ambil("tanggal-jadwal").value,
    jam: ambil("jam-jadwal").value,
    lokasi: ambil("lokasi-jadwal").value.trim(),
    harga: Number(ambil("harga-jadwal").value),
    status: ambil("status-jadwal").value,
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
