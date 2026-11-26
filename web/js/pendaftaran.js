function tampilkanFormRegister() {
    resetTombolMata();
    document.getElementById("halaman-login").classList.add("hidden");
    document.getElementById("halaman-register").classList.remove("hidden");
    document.getElementById("reg-nim").value = "";
    document.getElementById("reg-nama").value = "";
    document.getElementById("reg-email").value = "";
    document.getElementById("reg-nohp").value = "";
    document.getElementById("reg-password").value = "";
    document.getElementById("reg-konfirmasi").value = "";
    document.getElementById("reg-error").classList.add("hidden");
    document.getElementById("reg-sukses").classList.add("hidden");
}

function tampilkanFormLogin() {
    resetTombolMata();
    document.getElementById("halaman-register").classList.add("hidden");
    document.getElementById("halaman-login").classList.remove("hidden");
    document.getElementById("login-error").classList.add("hidden");
}

async function prosesRegister() {
    const nim = document.getElementById("reg-nim").value.trim();
    const nama = document.getElementById("reg-nama").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const nohp = document.getElementById("reg-nohp").value.trim();
    const pass = document.getElementById("reg-password").value;
    const konf = document.getElementById("reg-konfirmasi").value;
    const elErr = document.getElementById("reg-error");
    const elSukses = document.getElementById("reg-sukses");
    elErr.classList.add("hidden");
    elSukses.classList.add("hidden");

    if (!nim || !nama) {
        elErr.textContent = "Nama dan NIM wajib diisi!";
        elErr.classList.remove("hidden");
        return;
    }
    if (!/^\d{9}$/.test(nim)) {
        elErr.textContent = "NIM harus 9 digit angka!";
        elErr.classList.remove("hidden");
        return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        elErr.textContent = "Format email tidak valid!";
        elErr.classList.remove("hidden");
        return;
    }
    if (!/^\d{10,13}$/.test(nohp)) {
        elErr.textContent = "No HP harus berupa angka 10-13 digit!";
        elErr.classList.remove("hidden");
        return;
    }
    if (!pass || pass.length < 6) {
        elErr.textContent = "Password minimal 6 karakter!";
        elErr.classList.remove("hidden");
        return;
    }
    if (pass !== konf) {
        elErr.textContent = "Konfirmasi password tidak cocok!";
        elErr.classList.remove("hidden");
        return;
    }

    const res = await eel.register_mahasiswa(nim, nama, email, nohp, pass, konf)();
    if (res && res.status) {
        elSukses.textContent = res.pesan;
        elSukses.classList.remove("hidden");
        document.getElementById("reg-nim").value = "";
        document.getElementById("reg-nama").value = "";
        document.getElementById("reg-email").value = "";
        document.getElementById("reg-nohp").value = "";
        document.getElementById("reg-password").value = "";
        document.getElementById("reg-konfirmasi").value = "";
        resetTombolMata();
    } else {
        elErr.textContent = res ? res.pesan : "Gagal mendaftar";
        elErr.classList.remove("hidden");
    }
}

async function muatBadgePending() {
    const badge = document.getElementById("badge-pending");
    if (!badge) return;
    const res = await eel.get_registrasi_pending()();
    if (res && res.status && res.data && res.data.length > 0) {
        badge.textContent = res.data.length;
        badge.classList.remove("hidden");
    } else {
        badge.textContent = "0";
        badge.classList.add("hidden");
    }
}

async function muatDataPending() {
    const tbody = document.getElementById("tabel-pending");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="8" class="teks-kosong">Memuat data...</td></tr>';
    const res = await eel.get_registrasi_pending()();
    muatBadgePending();
    if (!res || !res.status || !res.data || res.data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="teks-kosong">Tidak ada pengajuan akun pending</td></tr>';
        return;
    }
    tbody.innerHTML = "";
    res.data.forEach(function(item, idx) {
        const tr = document.createElement("tr");

        const tdNo = document.createElement("td");
        tdNo.textContent = idx + 1;

        const tdNim = document.createElement("td");
        tdNim.textContent = item.nim;

        const tdNama = document.createElement("td");
        tdNama.textContent = item.nama;

        const tdEmail = document.createElement("td");
        tdEmail.textContent = item.email;

        const tdHp = document.createElement("td");
        tdHp.textContent = item.no_hp;

        const tdTgl = document.createElement("td");
        tdTgl.textContent = item.tgl_daftar || "-";

        const tdStat = document.createElement("td");
        const spanStat = document.createElement("span");
        spanStat.className = "badge badge-warning";
        spanStat.textContent = "Pending";
        tdStat.appendChild(spanStat);

        const tdAksi = document.createElement("td");

        const btnCek = document.createElement("button");
        btnCek.className = "btn btn-sekunder";
        btnCek.textContent = "Cek";
        btnCek.onclick = function() { bukaDetailPending(item); };

        const btnSetuju = document.createElement("button");
        btnSetuju.className = "btn btn-kembali";
        btnSetuju.textContent = "Setujui";
        btnSetuju.onclick = function() { prosesVerifikasiPending(item.id, "setujui"); };

        const btnTolak = document.createElement("button");
        btnTolak.className = "btn btn-hapus";
        btnTolak.textContent = "Tolak";
        btnTolak.onclick = function() { prosesVerifikasiPending(item.id, "tolak"); };

        tdAksi.appendChild(btnCek);
        tdAksi.appendChild(document.createTextNode(" "));
        tdAksi.appendChild(btnSetuju);
        tdAksi.appendChild(document.createTextNode(" "));
        tdAksi.appendChild(btnTolak);

        tr.appendChild(tdNo);
        tr.appendChild(tdNim);
        tr.appendChild(tdNama);
        tr.appendChild(tdEmail);
        tr.appendChild(tdHp);
        tr.appendChild(tdTgl);
        tr.appendChild(tdStat);
        tr.appendChild(tdAksi);
        tbody.appendChild(tr);
    });
    if (!sudahRenderPertama.pending) {
        sudahRenderPertama.pending = true;
        animasi.masukDaftar(tbody.querySelectorAll("tr"));
    }
}

function bukaDetailPending(item) {
    document.getElementById("detail-pending-nim").textContent = item.nim;
    document.getElementById("detail-pending-nama").textContent = item.nama;
    document.getElementById("detail-pending-email").textContent = item.email;
    document.getElementById("detail-pending-nohp").textContent = item.no_hp;
    document.getElementById("detail-pending-tgl").textContent = item.tgl_daftar || "-";
    document.getElementById("btn-detail-setujui").onclick = function() {
        tutupModal("modal-detail-pending");
        prosesVerifikasiPending(item.id, "setujui");
    };
    document.getElementById("btn-detail-tolak").onclick = function() {
        tutupModal("modal-detail-pending");
        prosesVerifikasiPending(item.id, "tolak");
    };
    document.getElementById("modal-detail-pending").classList.add("tampil");
}

async function prosesVerifikasiPending(id, aksi) {
    const label = aksi === "setujui" ? "menyetujui" : "menolak";
    if (!confirm("Apakah Anda yakin ingin " + label + " pendaftaran akun ini?")) return;
    const res = await eel.verifikasi_registrasi(id, aksi)();
    if (res && res.status) {
        alert(res.pesan);
        muatDataPending();
        if (aksi === "setujui") muatDataAnggota();
    } else {
        alert("Gagal: " + (res ? res.pesan : "Error"));
    }
}

