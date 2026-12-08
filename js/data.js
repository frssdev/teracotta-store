// Data utama aplikasi.
// Harga disimpan di satu tempat agar perhitungan tidak bergantung pada tampilan HTML.
const DATA_GAME = [
  {
    id: "minecraft",
    nama: "Minecraft",
    mataUang: "Minecoins",
    ikon: "M",
    populer: true,
    membutuhkanServer: false,
    contohId: "12345678",
    nominal: [
      { id: "mc-320", jumlah: 320, harga: 15000, label: "320 Minecoins", badge: "Populer" },
      { id: "mc-1020", jumlah: 1020, harga: 45000, label: "1.020 Minecoins", badge: "Hemat" },
      { id: "mc-1720", jumlah: 1720, harga: 75000, label: "1.720 Minecoins", badge: "" }
    ]
  },
  {
    id: "mobile-legends",
    nama: "Mobile Legends",
    mataUang: "Diamond",
    ikon: "ML",
    populer: true,
    membutuhkanServer: true,
    contohId: "12345678",
    nominal: [
      { id: "ml-86", jumlah: 86, harga: 20000, label: "86 Diamond", badge: "Populer" },
      { id: "ml-172", jumlah: 172, harga: 39000, label: "172 Diamond", badge: "Hemat" },
      { id: "ml-257", jumlah: 257, harga: 58000, label: "257 Diamond", badge: "" }
    ]
  },
  {
    id: "free-fire",
    nama: "Free Fire",
    mataUang: "Diamond",
    ikon: "FF",
    populer: true,
    membutuhkanServer: false,
    contohId: "12345678",
    nominal: [
      { id: "ff-70", jumlah: 70, harga: 10000, label: "70 Diamond", badge: "Populer" },
      { id: "ff-140", jumlah: 140, harga: 19000, label: "140 Diamond", badge: "Hemat" },
      { id: "ff-355", jumlah: 355, harga: 47000, label: "355 Diamond", badge: "" }
    ]
  },
  {
    id: "genshin-impact",
    nama: "Genshin Impact",
    mataUang: "Genesis Crystal",
    ikon: "GI",
    populer: false,
    membutuhkanServer: true,
    contohId: "12345678",
    nominal: [
      { id: "gi-60", jumlah: 60, harga: 16000, label: "60 Genesis Crystal", badge: "Populer" },
      { id: "gi-300", jumlah: 300, harga: 79000, label: "300 Genesis Crystal", badge: "Hemat" },
      { id: "gi-980", jumlah: 980, harga: 249000, label: "980 Genesis Crystal", badge: "" }
    ]
  }
];

// Biaya ini hanya contoh untuk memperlihatkan cara menghitung total pesanan.
const BIAYA_LAYANAN_SIMULASI = 1000;
const BATAS_RIWAYAT = 20;
const KUNCI_RIWAYAT = "terracotta-store-riwayat";
const DURASI_QRIS_MS = 5 * 60 * 1000;
