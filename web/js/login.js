async function prosesLogin() {
    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;
    const errEl = document.getElementById("login-error");
    if (!username || !password) {
        errEl.textContent = "Username dan password wajib diisi";
        errEl.classList.remove("hidden");
        animasi.gagalLogin();
        return;
    }
    if (username !== "admin" && (!/^\d+$/.test(username) || username.length !== 9)) {
        errEl.textContent = "NIM harus 9 digit angka";
        errEl.classList.remove("hidden");
        animasi.gagalLogin();
        return;
    }
    const hasil = await eel.login(username, password)();
    if (!hasil.status) {
        errEl.textContent = hasil.pesan;
        errEl.classList.remove("hidden");
        animasi.gagalLogin();
        return;
    }
    errEl.classList.add("hidden");
    tampilkanAplikasi(hasil.data.role, hasil.data.nama, hasil.data.username);
}

function tampilkanAplikasi(role, nama, username) {
    animasi.hentikanLoginLoop();
    roleSaatIni = role;
    document.getElementById("halaman-login").classList.add("hidden");
    const halReg = document.getElementById("halaman-register");
    if (halReg) halReg.classList.add("hidden");
    document.getElementById("app-wrapper").classList.remove("hidden");
    if (role === "mahasiswa" && username) {
        document.getElementById("topbar-nama").textContent = nama + " (" + username + ")";
    } else {
        document.getElementById("topbar-nama").textContent = nama;
    }
    document.getElementById("topbar-role").textContent = role;

    document.querySelectorAll("[data-role]").forEach(function(el) {
        const izin = el.getAttribute("data-role");
        if (izin === role) {
            el.style.display = "";
        } else {
            el.style.display = "none";
        }
    });

    if (role === "admin") {
        bukaHalaman("dashboard");
        muatBadgePending();
    } else {
        bukaHalaman("beranda");
    }
    resetTombolMata();
}

async function prosesLogout() {
    await eel.logout()();
    roleSaatIni = null;
    cacheCoverBuku = {};
    filterMhsPinjaman = "";
    resetTombolMata();

    document.getElementById("app-wrapper").classList.add("hidden");
    document.getElementById("halaman-login").classList.remove("hidden");
    document.getElementById("login-username").value = "";
    document.getElementById("login-password").value = "";
    document.getElementById("login-error").classList.add("hidden");

    const elSapaan = document.getElementById("mhs-banner-sapaan");
    if (elSapaan) elSapaan.textContent = "Halo, -";
    const elNim = document.getElementById("mhs-banner-nim");
    if (elNim) elNim.textContent = "NIM: -";
    const elStatus = document.getElementById("mhs-banner-status");
    if (elStatus) elStatus.textContent = "-";
    const elPeringatan = document.getElementById("mhs-banner-peringatan");
    if (elPeringatan) elPeringatan.classList.add("hidden");
    const elHutang = document.getElementById("mhs-stat-hutang");
    if (elHutang) { elHutang.textContent = "-"; elHutang.className = ""; }
    const elAktif = document.getElementById("mhs-stat-aktif");
    if (elAktif) elAktif.textContent = "-";
    const elProgres = document.getElementById("mhs-stat-progres");
    if (elProgres) elProgres.style.width = "0%";
    const elTelat = document.getElementById("mhs-stat-telat");
    if (elTelat) elTelat.textContent = "-";
    const elJatuh = document.getElementById("mhs-stat-jatuh-tempo");
    if (elJatuh) elJatuh.textContent = "-";

    const cPinjam = document.getElementById("mhs-sedang-pinjam-list");
    if (cPinjam) cPinjam.innerHTML = "";
    const cChips = document.getElementById("mhs-kategori-chips");
    if (cChips) cChips.innerHTML = "";
    const cRak = document.getElementById("mhs-rak-buku-list");
    if (cRak) cRak.innerHTML = "";
    const cGrid = document.getElementById("mhs-katalog-grid");
    if (cGrid) cGrid.innerHTML = "";
    const cTbody = document.getElementById("mhs-tbody-pinjaman");
    if (cTbody) cTbody.innerHTML = '<tr><td colspan="10" class="teks-kosong">Memuat data...</td></tr>';

    const inCari = document.getElementById("mhs-katalog-cari");
    if (inCari) inCari.value = "";
    const selKat = document.getElementById("mhs-katalog-kategori");
    if (selKat) selKat.value = "";
    const chkSem = document.getElementById("mhs-katalog-sembunyi");
    if (chkSem) chkSem.checked = false;
    const elAv = document.getElementById("mhs-profil-avatar");
    if (elAv) elAv.innerHTML = "";
    const elPn = document.getElementById("mhs-profil-nama");
    if (elPn) elPn.textContent = "-";
    const elPnim = document.getElementById("mhs-profil-nim");
    if (elPnim) elPnim.textContent = "NIM: -";
    const elPe = document.getElementById("mhs-profil-email-teks");
    if (elPe) elPe.textContent = "Email: -";
    const elPhp = document.getElementById("mhs-profil-hp-teks");
    if (elPhp) elPhp.textContent = "No. HP: -";
    const elPl = document.getElementById("mhs-pass-lama");
    if (elPl) elPl.value = "";
    const elPb = document.getElementById("mhs-pass-baru");
    if (elPb) elPb.value = "";
    const elPk = document.getElementById("mhs-pass-konfirmasi");
    if (elPk) elPk.value = "";
    sudahRenderPertama = {};
    animasi.masukLogin();
}

async function inisialisasi() {
    const hasil = await eel.cek_sesi()();
    if (hasil.status) {
        tampilkanAplikasi(hasil.data.role, hasil.data.nama, hasil.data.username);
    } else {
        animasi.masukLogin();
    }
}

function bukaModalGantiPassword() {
    resetTombolMata();
    document.getElementById("pass-lama").value = "";
    document.getElementById("pass-baru").value = "";
    document.getElementById("pass-konfirmasi").value = "";
    document.getElementById("modal-ganti-password").classList.add("tampil");
    animasi.bukaModal("modal-ganti-password");
}

async function simpanGantiPassword() {
    const lama = document.getElementById("pass-lama").value;
    const baru = document.getElementById("pass-baru").value;
    const konfirmasi = document.getElementById("pass-konfirmasi").value;
    if (!lama || !baru || !konfirmasi) {
        alert("Semua field wajib diisi");
        return;
    }
    if (baru.length < 6) {
        alert("Password baru minimal 6 karakter");
        return;
    }
    if (baru !== konfirmasi) {
        alert("Konfirmasi password baru tidak cocok");
        return;
    }
    if (baru === lama) {
        alert("Password baru harus berbeda dari password lama");
        return;
    }
    const hasil = await eel.ganti_password(lama, baru, konfirmasi)();
    if (hasil.status) {
        alert(hasil.pesan);
        resetTombolMata();
        tutupModal("modal-ganti-password");
        document.getElementById("pass-lama").value = "";
        document.getElementById("pass-baru").value = "";
        document.getElementById("pass-konfirmasi").value = "";
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

