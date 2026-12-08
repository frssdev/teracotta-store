// Kumpulan fungsi validasi dan penyimpanan aman untuk simulasi.
// Fungsi dibuat terpisah agar logika utama tetap mudah dibaca.
(function buatModulKeamanan() {
  "use strict";

  const POLA_ANGKA = /^\d+$/;
  const POLA_USER_ID = /^\d{6,12}$/;
  const POLA_SERVER_ID = /^\d{3,5}$/;

  function validasiUserId(nilai) {
    const userId = String(nilai || "").trim();
    if (!POLA_USER_ID.test(userId)) {
      return {
        valid: false,
        pesan: "User ID hanya boleh berisi angka, 6 sampai 12 digit."
      };
    }
    return { valid: true, nilai: userId, pesan: "" };
  }

  function validasiServerId(nilai, wajib) {
    const serverId = String(nilai || "").trim();
    if (!wajib && serverId === "") {
      return { valid: true, nilai: "", pesan: "" };
    }
    if (!POLA_SERVER_ID.test(serverId)) {
      return {
        valid: false,
        pesan: "Server ID hanya boleh berisi angka, 3 sampai 5 digit."
      };
    }
    return { valid: true, nilai: serverId, pesan: "" };
  }

  function hanyaAngka(nilai) {
    return POLA_ANGKA.test(String(nilai || ""));
  }

  function buatNomorPesanan() {
    const sekarang = new Date();
    const tanggal = [
      sekarang.getFullYear(),
      String(sekarang.getMonth() + 1).padStart(2, "0"),
      String(sekarang.getDate()).padStart(2, "0")
    ].join("");
    const angkaAcak = new Uint32Array(2);

    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      window.crypto.getRandomValues(angkaAcak);
    } else {
      // Fallback hanya untuk browser sangat lama; tetap tidak mengambil data pengguna.
      angkaAcak[0] = Date.now();
      angkaAcak[1] = Math.floor(Math.random() * 0x100000000);
    }

    const kode = Array.from(angkaAcak, function (angka) {
      return angka.toString(16).padStart(8, "0");
    }).join("");
    return "TRC-" + tanggal + "-" + kode;
  }

  function adalahRiwayatValid(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return false;
    }
    const kunciWajib = ["nomorPesanan", "gameId", "gameNama", "item", "total", "dibuatPada"];
    const semuaKunciAda = kunciWajib.every(function (kunci) {
      return Object.prototype.hasOwnProperty.call(data, kunci);
    });
    if (!semuaKunciAda) {
      return false;
    }
    return typeof data.nomorPesanan === "string"
      && typeof data.gameId === "string"
      && typeof data.gameNama === "string"
      && typeof data.item === "string"
      && typeof data.total === "number"
      && Number.isFinite(data.total)
      && data.total >= 0
      && typeof data.dibuatPada === "string";
  }

  function bacaRiwayat() {
    try {
      const tersimpan = window.localStorage.getItem(KUNCI_RIWAYAT);
      if (!tersimpan) {
        return [];
      }
      const data = JSON.parse(tersimpan);
      if (!Array.isArray(data)) {
        return [];
      }
      return data.filter(adalahRiwayatValid).slice(0, BATAS_RIWAYAT);
    } catch (error) {
      return [];
    }
  }

  function simpanRiwayat(riwayatBaru) {
    if (!adalahRiwayatValid(riwayatBaru)) {
      return false;
    }
    try {
      const riwayat = [riwayatBaru].concat(bacaRiwayat()).slice(0, BATAS_RIWAYAT);
      window.localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(riwayat));
      return true;
    } catch (error) {
      return false;
    }
  }

  function hapusRiwayat() {
    try {
      window.localStorage.removeItem(KUNCI_RIWAYAT);
      return true;
    } catch (error) {
      return false;
    }
  }

  // API publik yang dipakai app.js dan qris.js.
  window.TerracottaSecurity = {
    validasiUserId: validasiUserId,
    validasiServerId: validasiServerId,
    hanyaAngka: hanyaAngka,
    buatNomorPesanan: buatNomorPesanan,
    adalahRiwayatValid: adalahRiwayatValid,
    bacaRiwayat: bacaRiwayat,
    simpanRiwayat: simpanRiwayat,
    hapusRiwayat: hapusRiwayat
  };
}());
