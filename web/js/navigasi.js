function bukaHalaman(nama) {
    const semuaHalaman = document.querySelectorAll(".halaman");
    semuaHalaman.forEach(function(h) {
        h.classList.add("hidden");
    });

    const semuaNav = document.querySelectorAll(".nav-item");
    semuaNav.forEach(function(n) {
        n.classList.remove("aktif");
    });

    const targetHalaman = document.getElementById("halaman-" + nama) || document.getElementById(nama);
    if (targetHalaman) {
        targetHalaman.classList.remove("hidden");
    }

    const semuaNavItem = document.querySelectorAll(".nav-item");
    semuaNavItem.forEach(function(n) {
        if (n.getAttribute("onclick") === "bukaHalaman('" + nama + "')") {
            n.classList.add("aktif");
        }
    });

    if (nama === "dashboard") {
        muatDashboard();
    } else if (nama === "buku") {
        muatDataBuku();
    } else if (nama === "anggota") {
        muatDataAnggota();
    } else if (nama === "transaksi") {
        muatDataTransaksi();
    } else if (nama === "pending") {
        muatDataPending();
    } else if (nama === "beranda") {
        muatBerandaMahasiswa();
    } else if (nama === "mhs-katalog") {
        muatKatalogMahasiswa();
    } else if (nama === "mhs-pinjaman") {
        muatPinjamanSaya();
    } else if (nama === "mhs-profil") {
        muatProfilSaya();
    }
    animasi.masukHalaman(targetHalaman);
}

function tutupModal(idModal) {
    if (idModal === "modal-ganti-password") {
        resetTombolMata();
    }
    document.getElementById(idModal).classList.remove("tampil");
}

// ===========================
// DASHBOARD
// ===========================

function toggleSidebar(paksaTutup) {
    const sb = document.getElementById("sidebar");
    const ov = document.getElementById("sidebar-overlay");
    if (!sb) return;
    const tutup = paksaTutup === true || sb.classList.contains("terbuka");
    sb.classList.toggle("terbuka", !tutup);
    if (ov) ov.classList.toggle("tampil", !tutup);
}

