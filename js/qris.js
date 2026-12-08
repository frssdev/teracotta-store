// Modul QRIS simulasi.
// QR yang digambar sengaja palsu dan tidak mengikuti format pembayaran nyata.
(function buatModulQris() {
  "use strict";

  let intervalTimer = null;
  let waktuBerakhir = 0;
  let dataPesananAktif = null;

  function buatPolaPalsu(nomorPesanan) {
    const ukuran = 21;
    const pola = [];
    let nilai = 0;
    for (let indeks = 0; indeks < nomorPesanan.length; indeks += 1) {
      nilai += nomorPesanan.charCodeAt(indeks);
    }
    for (let baris = 0; baris < ukuran; baris += 1) {
      pola[baris] = [];
      for (let kolom = 0; kolom < ukuran; kolom += 1) {
        const acakSederhana = (nilai + baris * 17 + kolom * 31 + baris * kolom) % 7;
        pola[baris][kolom] = acakSederhana < 3;
      }
    }
    tambahkanPenandaSudut(pola, 0, 0);
    tambahkanPenandaSudut(pola, ukuran - 7, 0);
    tambahkanPenandaSudut(pola, 0, ukuran - 7);
    return pola;
  }

  function tambahkanPenandaSudut(pola, mulaiBaris, mulaiKolom) {
    for (let baris = 0; baris < 7; baris += 1) {
      for (let kolom = 0; kolom < 7; kolom += 1) {
        const tepi = baris === 0 || baris === 6 || kolom === 0 || kolom === 6;
        const tengah = baris >= 2 && baris <= 4 && kolom >= 2 && kolom <= 4;
        pola[mulaiBaris + baris][mulaiKolom + kolom] = tepi || tengah;
      }
    }
  }

  function gambarQrPalsu(canvas, nomorPesanan) {
    const konteks = canvas.getContext("2d");
    if (!konteks) {
      return;
    }
    const ukuran = 21;
    const sel = canvas.width / ukuran;
    const pola = buatPolaPalsu(nomorPesanan);
    konteks.fillStyle = "#ffffff";
    konteks.fillRect(0, 0, canvas.width, canvas.height);
    konteks.fillStyle = "#3d2b2b";
    for (let baris = 0; baris < ukuran; baris += 1) {
      for (let kolom = 0; kolom < ukuran; kolom += 1) {
        if (pola[baris][kolom]) {
          konteks.fillRect(Math.floor(kolom * sel), Math.floor(baris * sel), Math.ceil(sel), Math.ceil(sel));
        }
      }
    }
  }

  function formatWaktu(sisaMs) {
    const totalDetik = Math.max(0, Math.ceil(sisaMs / 1000));
    const menit = String(Math.floor(totalDetik / 60)).padStart(2, "0");
    const detik = String(totalDetik % 60).padStart(2, "0");
    return menit + ":" + detik;
  }

  function perbaruiTampilanTimer(callback) {
    const sisaMs = Math.max(0, waktuBerakhir - Date.now());
    const persentase = Math.max(0, Math.min(100, (sisaMs / DURASI_QRIS_MS) * 100));
    callback(formatWaktu(sisaMs), persentase);
    if (sisaMs === 0) {
      hentikanTimer();
      callback("00:00", 0, true);
    }
  }

  function mulaiTimer(callback) {
    hentikanTimer();
    waktuBerakhir = Date.now() + DURASI_QRIS_MS;
    perbaruiTampilanTimer(callback);
    intervalTimer = window.setInterval(function () {
      perbaruiTampilanTimer(callback);
    }, 1000);
  }

  function hentikanTimer() {
    if (intervalTimer !== null) {
      window.clearInterval(intervalTimer);
      intervalTimer = null;
    }
  }

  function tampilkanQris(dataPesanan, callbackTimer) {
    dataPesananAktif = dataPesanan;
    const canvas = document.getElementById("qr-canvas");
    gambarQrPalsu(canvas, dataPesanan.nomorPesanan);
    document.getElementById("qris-amount").textContent = dataPesanan.totalFormat;
    document.getElementById("qris-order-number").textContent = dataPesanan.nomorPesanan;
    document.getElementById("qris-status").textContent = "Menunggu pembayaran";
    mulaiTimer(callbackTimer);
  }

  function dapatkanPesananAktif() {
    return dataPesananAktif;
  }

  function batalkan() {
    hentikanTimer();
    dataPesananAktif = null;
  }

  window.TerracottaQris = {
    tampilkanQris: tampilkanQris,
    hentikanTimer: hentikanTimer,
    dapatkanPesananAktif: dapatkanPesananAktif,
    batalkan: batalkan
  };
}());
