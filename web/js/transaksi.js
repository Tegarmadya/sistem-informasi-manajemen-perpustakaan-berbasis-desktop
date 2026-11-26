async function muatDataTransaksi() {
    const hasilAnggota = await eel.get_semua_anggota()();
    const selectAnggota = document.getElementById("select-anggota-pinjam");
    selectAnggota.innerHTML = "<option value=''>-- Pilih Anggota --</option>";
    if (hasilAnggota.status) {
        hasilAnggota.data.forEach(function(a) {
            const opt = document.createElement("option");
            opt.value = a.id;
            opt.textContent = a.nim + " - " + a.nama;
            selectAnggota.appendChild(opt);
        });
    }

    const hasilBuku = await eel.get_buku_tersedia()();
    const selectBuku = document.getElementById("select-buku-pinjam");
    selectBuku.innerHTML = "<option value=''>-- Pilih Buku --</option>";
    if (hasilBuku.status) {
        hasilBuku.data.forEach(function(b) {
            const opt = document.createElement("option");
            opt.value = b.id;
            opt.textContent = b.kode_buku + " - " + b.judul + " (Stok: " + b.stok + ")";
            selectBuku.appendChild(opt);
        });
    }

    tampilJatuhTempo();
    muatTabelPeminjaman();
}

function tampilJatuhTempo() {
    const tgl = new Date();
    tgl.setDate(tgl.getDate() + 7);
    const hari = String(tgl.getDate()).padStart(2, "0");
    const bulan = String(tgl.getMonth() + 1).padStart(2, "0");
    const tahun = tgl.getFullYear();
    document.getElementById("tampil-jatuh-tempo").value = tahun + "-" + bulan + "-" + hari;
}

async function prossPinjamBuku() {
    const anggotaId = document.getElementById("select-anggota-pinjam").value;
    const bukuId = document.getElementById("select-buku-pinjam").value;

    if (!anggotaId || !bukuId) {
        alert("Pilih anggota dan buku terlebih dahulu!");
        return;
    }

    const hasil = await eel.pinjam_buku(parseInt(anggotaId), parseInt(bukuId))();
    if (hasil.status) {
        alert(hasil.pesan);
        muatDataTransaksi();
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

function ubahFilterPeminjaman(status) {
    filterStatusPeminjaman = status;
    const semuaTombol = document.querySelectorAll("#filter-peminjaman .filter-tab");
    semuaTombol.forEach(function(btn) {
        btn.classList.remove("aktif");
        if (btn.getAttribute("onclick") === "ubahFilterPeminjaman('" + status + "')") {
            btn.classList.add("aktif");
        }
    });
    muatTabelPeminjaman();
}

async function muatTabelPeminjaman() {
    const hasil = await eel.get_semua_peminjaman(filterStatusPeminjaman)();
    const tbody = document.getElementById("tbody-peminjaman");
    tbody.innerHTML = "";

    if (!hasil.status || hasil.data.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "12");
        td.className = "teks-kosong";
        td.textContent = hasil.status ? "Tidak ada data peminjaman untuk filter ini." : "Gagal memuat data";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    hasil.data.forEach(function(p, index) {
        const tr = document.createElement("tr");

        const tdNo = document.createElement("td");
        tdNo.textContent = index + 1;

        const tdKode = document.createElement("td");
        tdKode.textContent = p.kode_buku;

        const tdJudul = document.createElement("td");
        tdJudul.textContent = p.judul;

        const tdNim = document.createElement("td");
        tdNim.textContent = p.nim;

        const tdNama = document.createElement("td");
        tdNama.textContent = p.nama;

        const tdPinjam = document.createElement("td");
        tdPinjam.textContent = p.tgl_pinjam;

        const tdJatuh = document.createElement("td");
        tdJatuh.textContent = p.tgl_jatuh_tempo;

        const tdKembali = document.createElement("td");
        tdKembali.textContent = p.tgl_kembali || "-";

        const tdDenda = document.createElement("td");
        tdDenda.textContent = p.denda > 0 ? "Rp " + p.denda.toLocaleString("id-ID") : "-";

        const tdStatus = document.createElement("td");
        const badge = document.createElement("span");
        if (p.status_tampil === "telat") {
            badge.className = "badge badge-telat";
            badge.textContent = "Telat";
        } else if (p.status_tampil === "dipinjam") {
            badge.className = "badge badge-dipinjam";
            badge.textContent = "Dipinjam";
        } else {
            badge.className = "badge badge-dikembalikan";
            badge.textContent = "Dikembalikan";
        }
        tdStatus.appendChild(badge);

        const tdStatusBayar = document.createElement("td");
        if (p.status_bayar === "Lunas") {
            const b = document.createElement("span");
            b.className = "badge badge-dikembalikan";
            b.textContent = "Lunas";
            tdStatusBayar.appendChild(b);
        } else if (p.status_bayar === "Belum Dibayar") {
            const b = document.createElement("span");
            b.className = "badge badge-telat";
            b.textContent = "Belum Dibayar";
            tdStatusBayar.appendChild(b);
        } else {
            tdStatusBayar.textContent = "-";
        }

        const tdAksi = document.createElement("td");
        if (p.status === "dipinjam") {
            const btnKembali = document.createElement("button");
            btnKembali.className = "btn btn-hijau";
            btnKembali.textContent = "Kembalikan";
            btnKembali.onclick = function() { prosesKembalikan(p.id, p.judul); };
            tdAksi.appendChild(btnKembali);
        } else if (p.status === "dikembalikan" && p.status_bayar === "Belum Dibayar") {
            const btnLunas = document.createElement("button");
            btnLunas.className = "btn btn-primer";
            btnLunas.textContent = "Tandai Lunas";
            btnLunas.onclick = function() { prosesBayarDenda(p.id, p.nama, p.denda); };
            tdAksi.appendChild(btnLunas);
        } else {
            tdAksi.textContent = "-";
        }

        tr.appendChild(tdNo);
        tr.appendChild(tdKode);
        tr.appendChild(tdJudul);
        tr.appendChild(tdNim);
        tr.appendChild(tdNama);
        tr.appendChild(tdPinjam);
        tr.appendChild(tdJatuh);
        tr.appendChild(tdKembali);
        tr.appendChild(tdDenda);
        tr.appendChild(tdStatus);
        tr.appendChild(tdStatusBayar);
        tr.appendChild(tdAksi);
        tbody.appendChild(tr);
    });
    if (filterStatusPeminjaman === "semua" && !sudahRenderPertama.transaksi) {
        sudahRenderPertama.transaksi = true;
        animasi.masukDaftar(tbody.querySelectorAll("tr"));
    }
}

async function prosesBayarDenda(id, nama, denda) {
    const konfirmasi = confirm("Tandai lunas denda Rp " + denda.toLocaleString("id-ID") + " untuk " + nama + "?");
    if (!konfirmasi) return;

    const hasil = await eel.bayar_denda(id)();
    if (hasil.status) {
        alert(hasil.pesan);
        muatDataTransaksi();
        muatDashboard();
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

async function prosesKembalikan(id, judul) {
    const konfirmasi = confirm("Kembalikan buku \"" + judul + "\"?");
    if (!konfirmasi) return;

    const hasil = await eel.kembalikan_buku(id)();
    if (hasil.status) {
        alert(hasil.pesan);
        muatDataTransaksi();
        muatDashboard();
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

// ===========================
// CSV EXPORT DAN IMPORT
// ===========================

