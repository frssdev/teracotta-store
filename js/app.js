// Logika utama Terracotta Store.
// Semua perubahan tampilan dilakukan melalui DOM API tanpa menyisipkan HTML mentah.
(function jalankanAplikasi() {
  "use strict";

  const keamanan = window.TerracottaSecurity;
  const qris = window.TerracottaQris;
  const formatRupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
  const formatTanggal = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
  const state = {
    game: null,
    nominal: null,
    metode: "qris",
    langkah: 1,
    pesanan: null,
    sedangMemproses: false
  };

  const elemen = {
    gameGrid: document.getElementById("game-grid"),
    gameEmpty: document.getElementById("game-empty"),
    pencarian: document.getElementById("pencarian-game"),
    gameTerpilih: document.getElementById("game-terpilih-text"),
    buyerName: document.getElementById("buyer-name"),
    userId: document.getElementById("user-id"),
    serverId: document.getElementById("server-id"),
    serverField: document.getElementById("server-field"),
    buyerNameError: document.getElementById("buyer-name-error"),
    userError: document.getElementById("user-id-error"),
    serverError: document.getElementById("server-id-error"),
    nominalGrid: document.getElementById("nominal-grid"),
    nominalError: document.getElementById("nominal-error"),
    ringkasan: document.getElementById("order-summary"),
    qrisSection: document.getElementById("qris-section"),
    qrisStatus: document.getElementById("qris-status"),
    timer: document.getElementById("qris-timer"),
    timerProgress: document.getElementById("timer-progress"),
    simulatePayment: document.getElementById("simulate-payment"),
    cancelOrder: document.getElementById("cancel-order"),
    newQris: document.getElementById("new-qris"),
    successSection: document.getElementById("success-section"),
    successNumber: document.getElementById("success-order-number"),
    successSummary: document.getElementById("success-summary"),
    historyList: document.getElementById("history-list"),
    clearHistory: document.getElementById("clear-history"),
    toastContainer: document.getElementById("toast-container"),
    form: document.getElementById("form-top-up"),
    buttonBayar: document.getElementById("button-bayar"),
    progressBar: document.getElementById("step-progress-bar")
  };

  function ambilGame(id) {
    return DATA_GAME.find(function (game) {
      return game.id === id;
    }) || null;
  }

  function formatHarga(harga) {
    return formatRupiah.format(harga);
  }

  function buatElemen(tag, kelas, teks) {
    const elemenBaru = document.createElement(tag);
    if (kelas) {
      elemenBaru.className = kelas;
    }
    if (teks !== undefined) {
      elemenBaru.textContent = teks;
    }
    return elemenBaru;
  }

  function tampilkanToast(pesan, tipe) {
    const toast = buatElemen("div", "toast " + (tipe || ""), pesan);
    elemen.toastContainer.appendChild(toast);
    window.setTimeout(function () {
      toast.remove();
    }, 3600);
  }

  function renderKartuGame() {
    const kataKunci = elemen.pencarian.value.trim().toLowerCase();
    const filterAktif = document.querySelector(".filter-button.is-active").dataset.filter;
    const gameTampil = DATA_GAME.filter(function (game) {
      const cocokNama = game.nama.toLowerCase().includes(kataKunci);
      const cocokFilter = filterAktif === "semua" || game.populer;
      return cocokNama && cocokFilter;
    });
    elemen.gameGrid.querySelectorAll(".game-card").forEach(function (kartu) {
      kartu.remove();
    });
    elemen.gameEmpty.hidden = gameTampil.length > 0;
    gameTampil.forEach(function (game) {
      elemen.gameGrid.insertBefore(buatKartuGame(game), elemen.gameEmpty);
    });
  }

  function buatKartuGame(game) {
    const kartu = buatElemen("article", "game-card reveal is-visible");
    const ikon = buatElemen("div", "game-icon", game.ikon);
    ikon.setAttribute("aria-hidden", "true");
    kartu.appendChild(ikon);
    if (game.populer) {
      kartu.appendChild(buatElemen("span", "game-badge", "Populer"));
    }
    kartu.appendChild(buatElemen("h3", "", game.nama));
    kartu.appendChild(buatElemen("p", "", "Top up " + game.mataUang));
    const tombol = buatElemen("button", "button button-primary", "Pilih Game");
    tombol.type = "button";
    tombol.addEventListener("click", function () {
      pilihGame(game.id);
    });
    kartu.appendChild(tombol);
    return kartu;
  }

  function pilihGame(idGame) {
    state.game = ambilGame(idGame);
    state.nominal = null;
    if (!state.game) {
      tampilkanToast("Game tidak ditemukan.", "error");
      return;
    }
    elemen.gameTerpilih.textContent = "Game terpilih: " + state.game.nama + " (" + state.game.mataUang + ")";
    elemen.serverField.hidden = !state.game.membutuhkanServer;
    elemen.serverId.required = state.game.membutuhkanServer;
    elemen.serverId.value = "";
    renderNominal();
    pindahLangkah(1);
    document.getElementById("top-up").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderNominal() {
    elemen.nominalGrid.replaceChildren();
    if (!state.game) {
      return;
    }
    state.game.nominal.forEach(function (nominal) {
      const tombol = buatElemen("button", "nominal-option");
      tombol.type = "button";
      tombol.dataset.nominalId = nominal.id;
      tombol.appendChild(buatElemen("strong", "", nominal.label));
      tombol.appendChild(buatElemen("small", "", formatHarga(nominal.harga)));
      if (nominal.badge) {
        tombol.appendChild(buatElemen("span", "option-badge", nominal.badge));
      }
      tombol.appendChild(buatElemen("span", "option-check", "✓"));
      tombol.addEventListener("click", function () {
        pilihNominal(nominal.id);
      });
      elemen.nominalGrid.appendChild(tombol);
    });
  }

  function pilihNominal(idNominal) {
    if (!state.game) {
      return;
    }
    state.nominal = state.game.nominal.find(function (nominal) {
      return nominal.id === idNominal;
    }) || null;
    elemen.nominalGrid.querySelectorAll(".nominal-option").forEach(function (tombol) {
      tombol.classList.toggle("is-selected", tombol.dataset.nominalId === idNominal);
    });
    elemen.nominalError.textContent = "";
  }

  function validasiDataPemain() {
    const namaPembeli = elemen.buyerName.value.trim();
    const hasilUser = keamanan.validasiUserId(elemen.userId.value);
    const hasilServer = keamanan.validasiServerId(elemen.serverId.value, Boolean(state.game && state.game.membutuhkanServer));
    const namaValid = namaPembeli.length >= 1
      && namaPembeli.length <= 100
      && !/[\u0000-\u001f\u007f]/.test(namaPembeli);
    elemen.buyerNameError.textContent = namaValid ? "" : "Nama pembeli wajib diisi (maksimal 100 karakter).";
    elemen.userError.textContent = hasilUser.pesan;
    elemen.serverError.textContent = hasilServer.pesan;
    return namaValid && hasilUser.valid && hasilServer.valid;
  }

  function validasiLangkah(langkah) {
    if (langkah === 1) {
      if (!state.game) {
        tampilkanToast("Pilih game terlebih dahulu.", "error");
        return false;
      }
      return validasiDataPemain();
    }
    if (langkah === 2) {
      if (!state.nominal) {
        elemen.nominalError.textContent = "Pilih salah satu nominal sebelum melanjutkan.";
        return false;
      }
    }
    return true;
  }

  function pindahLangkah(langkahBerikutnya) {
    if (langkahBerikutnya > state.langkah && !validasiLangkah(state.langkah)) {
      return;
    }
    document.querySelectorAll(".form-step").forEach(function (bagian) {
      const aktif = Number(bagian.dataset.step) === langkahBerikutnya;
      bagian.hidden = !aktif;
      bagian.classList.toggle("is-active", aktif);
    });
    document.querySelectorAll("[data-step-indicator]").forEach(function (indikator) {
      const nomor = Number(indikator.dataset.stepIndicator);
      indikator.classList.toggle("is-active", nomor === langkahBerikutnya);
      indikator.classList.toggle("is-complete", nomor < langkahBerikutnya);
    });
    state.langkah = langkahBerikutnya;
    elemen.progressBar.style.width = ((langkahBerikutnya - 1) / 3 * 100) + "%";
    if (langkahBerikutnya === 4) {
      renderRingkasan();
    }
  }

  function buatBarisRingkasan(label, nilai, kelas) {
    const baris = buatElemen("div", "summary-row " + (kelas || ""));
    baris.appendChild(buatElemen("dt", "", label));
    baris.appendChild(buatElemen("dd", "", nilai));
    return baris;
  }

  function hitungTotal() {
    return state.nominal.harga + BIAYA_LAYANAN_SIMULASI;
  }

  function buatDataPesanan() {
    return {
      nomorPesanan: keamanan.buatNomorPesanan(),
      buyerName: elemen.buyerName.value.trim(),
      gameId: state.game.id,
      gameNama: state.game.nama,
      itemId: state.nominal.id,
      userId: elemen.userId.value.trim(),
      serverId: elemen.serverId.value.trim(),
      item: state.nominal.label,
      harga: state.nominal.harga,
      biayaLayanan: BIAYA_LAYANAN_SIMULASI,
      total: hitungTotal(),
      totalFormat: formatHarga(hitungTotal()),
      dibuatPada: new Date().toISOString()
    };
  }

  function renderRingkasan() {
    if (!state.game || !state.nominal) {
      return;
    }
    elemen.ringkasan.replaceChildren();
    elemen.ringkasan.appendChild(buatBarisRingkasan("Nama pembeli", elemen.buyerName.value.trim()));
    elemen.ringkasan.appendChild(buatBarisRingkasan("Game", state.game.nama));
    elemen.ringkasan.appendChild(buatBarisRingkasan("User ID", elemen.userId.value.trim()));
    if (state.game.membutuhkanServer) {
      elemen.ringkasan.appendChild(buatBarisRingkasan("Server ID", elemen.serverId.value.trim()));
    }
    elemen.ringkasan.appendChild(buatBarisRingkasan("Nominal", state.nominal.label));
    elemen.ringkasan.appendChild(buatBarisRingkasan("Harga", formatHarga(state.nominal.harga)));
    elemen.ringkasan.appendChild(buatBarisRingkasan("Biaya layanan simulasi", formatHarga(BIAYA_LAYANAN_SIMULASI)));
    elemen.ringkasan.appendChild(buatBarisRingkasan("Total", formatHarga(hitungTotal()), "total"));
  }

  function mulaiPembuatanQris() {
    if (!validasiDataPemain() || !state.nominal) {
      tampilkanToast("Periksa data pemain dan nominal terlebih dahulu.", "error");
      return;
    }
    state.sedangMemproses = true;
    elemen.buttonBayar.disabled = true;
    elemen.buttonBayar.textContent = "Membuat QRIS...";
    window.setTimeout(function () {
      state.pesanan = buatDataPesanan();
      elemen.buttonBayar.disabled = false;
      elemen.buttonBayar.textContent = "Bayar dengan QRIS →";
      state.sedangMemproses = false;
      tampilkanQris();
    }, 700);
  }

  function tampilkanQris() {
    elemen.qrisSection.hidden = false;
    elemen.successSection.hidden = true;
    elemen.simulatePayment.disabled = false;
    elemen.simulatePayment.textContent = "Simulasikan Pembayaran Berhasil";
    elemen.newQris.hidden = true;
    qris.tampilkanQris(state.pesanan, perbaruiTimer);
    elemen.qrisSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function perbaruiTimer(teksWaktu, persentase, kadaluarsa) {
    elemen.timer.textContent = teksWaktu;
    elemen.timerProgress.style.width = persentase + "%";
    if (kadaluarsa) {
      elemen.qrisStatus.textContent = "Kedaluwarsa";
      elemen.simulatePayment.disabled = true;
      elemen.newQris.hidden = false;
      tampilkanToast("QRIS simulasi sudah kedaluwarsa.", "error");
    }
  }

  async function simulasikanPembayaran() {
    if (state.sedangMemproses || !state.pesanan) {
      return;
    }
    state.sedangMemproses = true;
    elemen.simulatePayment.disabled = true;
    elemen.simulatePayment.textContent = "Memproses pembayaran...";
    try {
      const respons = await fetch("api/orders.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state.pesanan)
      });
      const hasil = await respons.json();
      if (!respons.ok) {
        throw new Error(hasil.error || "Pesanan tidak dapat disimpan.");
      }
      qris.hentikanTimer();
      elemen.qrisStatus.textContent = "Pembayaran simulasi berhasil";
      keamanan.simpanRiwayat(state.pesanan);
      tampilkanSukses();
    } catch (error) {
      tampilkanToast(error.message || "Tidak dapat menyimpan pesanan ke database. Periksa koneksi server lalu coba lagi.", "error");
      elemen.simulatePayment.disabled = elemen.qrisStatus.textContent === "Kedaluwarsa";
      elemen.simulatePayment.textContent = "Simulasikan Pembayaran Berhasil";
    } finally {
      state.sedangMemproses = false;
    }
  }

  function tampilkanSukses() {
    elemen.qrisSection.hidden = true;
    elemen.successSection.hidden = false;
    buatConfetti();
    elemen.successNumber.textContent = state.pesanan.nomorPesanan;
    elemen.successSummary.replaceChildren();
    elemen.successSummary.appendChild(buatBarisRingkasan("Nama pembeli", state.pesanan.buyerName));
    elemen.successSummary.appendChild(buatBarisRingkasan("Game", state.pesanan.gameNama));
    elemen.successSummary.appendChild(buatBarisRingkasan("Nominal", state.pesanan.item));
    elemen.successSummary.appendChild(buatBarisRingkasan("Total simulasi", state.pesanan.totalFormat, "total"));
    renderRiwayat();
    elemen.successSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buatConfetti() {
    const kartuSukses = document.querySelector(".success-card");
    kartuSukses.querySelectorAll(".confetti").forEach(function (item) { item.remove(); });
    for (let indeks = 0; indeks < 18; indeks += 1) {
      const potongan = buatElemen("span", "confetti");
      potongan.style.setProperty("--confetti-x", ((indeks % 9) - 4) * 28 + "px");
      potongan.style.setProperty("--confetti-delay", (indeks * 35) + "ms");
      potongan.classList.add(indeks % 2 === 0 ? "confetti-pink" : "confetti-terra");
      kartuSukses.appendChild(potongan);
    }
  }

  function batalkanPesanan() {
    qris.batalkan();
    elemen.qrisSection.hidden = true;
    state.pesanan = null;
    tampilkanToast("Pesanan simulasi dibatalkan.", "success");
    document.getElementById("top-up").scrollIntoView({ behavior: "smooth" });
  }

  function resetTopUp() {
    qris.batalkan();
    state.game = null;
    state.nominal = null;
    state.pesanan = null;
    state.langkah = 1;
    elemen.form.reset();
    elemen.serverField.hidden = false;
    elemen.serverId.required = false;
    elemen.gameTerpilih.textContent = "Pilih game dari daftar di atas untuk memulai.";
    elemen.nominalGrid.replaceChildren();
    elemen.qrisSection.hidden = true;
    elemen.successSection.hidden = true;
    elemen.simulatePayment.disabled = false;
    elemen.simulatePayment.textContent = "Simulasikan Pembayaran Berhasil";
    elemen.newQris.hidden = true;
    pindahLangkah(1);
    document.getElementById("daftar-game").scrollIntoView({ behavior: "smooth" });
  }

  function renderRiwayat() {
    const riwayat = keamanan.bacaRiwayat();
    elemen.historyList.replaceChildren();
    elemen.clearHistory.hidden = riwayat.length === 0;
    if (riwayat.length === 0) {
      const kosong = buatElemen("div", "empty-history");
      kosong.appendChild(buatElemen("span", "", "▧"));
      kosong.appendChild(buatElemen("h3", "", "Belum ada riwayat"));
      kosong.appendChild(buatElemen("p", "", "Pesanan simulasi yang selesai akan muncul di sini."));
      elemen.historyList.appendChild(kosong);
      return;
    }
    riwayat.forEach(function (pesanan) {
      const kartu = buatElemen("article", "history-card");
      kartu.appendChild(buatElemen("strong", "", pesanan.nomorPesanan));
      kartu.appendChild(buatElemen("span", "", pesanan.gameNama + " — " + pesanan.item));
      kartu.appendChild(buatElemen("p", "", "Total: " + formatHarga(pesanan.total) + " • User ID: " + pesanan.userId));
      const waktu = document.createElement("time");
      waktu.dateTime = pesanan.dibuatPada;
      waktu.textContent = formatTanggal.format(new Date(pesanan.dibuatPada));
      kartu.appendChild(waktu);
      elemen.historyList.appendChild(kartu);
    });
  }

  function hapusSemuaRiwayat() {
    if (!window.confirm("Hapus semua riwayat simulasi dari perangkat ini?")) {
      return;
    }
    keamanan.hapusRiwayat();
    renderRiwayat();
    tampilkanToast("Riwayat simulasi sudah dihapus.", "success");
  }

  function aturNavigasiMobile() {
    const tombolMenu = document.querySelector(".menu-toggle");
    const menu = document.getElementById("menu-navigasi");
    tombolMenu.addEventListener("click", function () {
      const terbuka = menu.classList.toggle("is-open");
      tombolMenu.setAttribute("aria-expanded", String(terbuka));
    });
    menu.querySelectorAll("a").forEach(function (tautan) {
      tautan.addEventListener("click", function () {
        menu.classList.remove("is-open");
        tombolMenu.setAttribute("aria-expanded", "false");
      });
    });
  }

  function aturReveal() {
    const elemenReveal = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elemenReveal.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    elemenReveal.forEach(function (item) { observer.observe(item); });
  }

  function pasangEvent() {
    elemen.pencarian.addEventListener("input", renderKartuGame);
    document.querySelectorAll(".filter-button").forEach(function (tombol) {
      tombol.addEventListener("click", function () {
        document.querySelectorAll(".filter-button").forEach(function (item) { item.classList.remove("is-active"); });
        tombol.classList.add("is-active");
        renderKartuGame();
      });
    });
    document.querySelectorAll("[data-next-step]").forEach(function (tombol) {
      tombol.addEventListener("click", function () { pindahLangkah(Number(tombol.dataset.nextStep)); });
    });
    document.querySelectorAll("[data-prev-step]").forEach(function (tombol) {
      tombol.addEventListener("click", function () { pindahLangkah(Number(tombol.dataset.prevStep)); });
    });
    elemen.form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!state.sedangMemproses) {
        mulaiPembuatanQris();
      }
    });
    elemen.simulatePayment.addEventListener("click", simulasikanPembayaran);
    elemen.cancelOrder.addEventListener("click", batalkanPesanan);
    elemen.newQris.addEventListener("click", tampilkanQris);
    document.getElementById("top-up-again").addEventListener("click", resetTopUp);
    document.getElementById("see-history").addEventListener("click", function () {
      document.getElementById("riwayat").scrollIntoView({ behavior: "smooth" });
    });
    elemen.clearHistory.addEventListener("click", hapusSemuaRiwayat);
    elemen.buyerName.addEventListener("input", function () { elemen.buyerNameError.textContent = ""; });
    elemen.userId.addEventListener("input", function () { elemen.userError.textContent = ""; });
    elemen.serverId.addEventListener("input", function () { elemen.serverError.textContent = ""; });
  }

  function mulaiAplikasi() {
    renderKartuGame();
    renderRiwayat();
    aturNavigasiMobile();
    pasangEvent();
    aturReveal();
  }

  mulaiAplikasi();
}());
