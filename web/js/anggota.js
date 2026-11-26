async function muatDataAnggota(katakunci) {
    katakunci = katakunci || "";
    const hasil = await eel.get_semua_anggota(katakunci)();
    const tbody = document.getElementById("tbody-anggota");
    tbody.innerHTML = "";

    if (!hasil.status) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "7");
        td.className = "teks-kosong";
        td.textContent = "Gagal memuat data: " + hasil.pesan;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    if (hasil.data.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "7");
        td.className = "teks-kosong";
        td.textContent = "Belum ada data anggota.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    hasil.data.forEach(function(anggota, index) {
        const tr = document.createElement("tr");

        const tdNo = document.createElement("td");
        tdNo.textContent = index + 1;

        const tdNim = document.createElement("td");
        tdNim.textContent = anggota.nim;

        const tdNama = document.createElement("td");
        tdNama.textContent = anggota.nama;

        const tdEmail = document.createElement("td");
        tdEmail.textContent = anggota.email || "-";

        const tdHp = document.createElement("td");
        tdHp.textContent = anggota.no_hp || "-";

        const tdFoto = document.createElement("td");
        function buatAvatarInisial(nama) {
            const div = document.createElement("div");
            div.className = "avatar-inisial";
            const huruf = (nama || "?").trim().charAt(0).toUpperCase() || "?";
            div.textContent = huruf;
            return div;
        }
        if (anggota.foto) {
            const img = document.createElement("img");
            img.id = "thumb-anggota-" + anggota.id;
            img.className = "img-thumbnail";
            img.alt = "foto";
            tdFoto.appendChild(img);
            eel.get_foto_anggota(anggota.id)().then(function(res) {
                const el = document.getElementById("thumb-anggota-" + anggota.id);
                if (res.status && res.data && el) {
                    el.src = res.data;
                } else if (el && el.parentNode) {
                    el.parentNode.replaceChild(buatAvatarInisial(anggota.nama), el);
                }
            });
        } else {
            tdFoto.appendChild(buatAvatarInisial(anggota.nama));
        }

        const tdAksi = document.createElement("td");

        const btnEdit = document.createElement("button");
        btnEdit.className = "btn btn-edit";
        btnEdit.textContent = "Edit";
        btnEdit.onclick = function() { bukaMEditAnggota(anggota); };

        const btnHapus = document.createElement("button");
        btnHapus.className = "btn btn-bahaya";
        btnHapus.textContent = "Hapus";
        btnHapus.style.marginLeft = "5px";
        btnHapus.onclick = function() { hapusAnggota(anggota.id, anggota.nama); };

        const btnReset = document.createElement("button");
        btnReset.className = "btn btn-sekunder";
        btnReset.textContent = "Reset Pass";
        btnReset.style.marginLeft = "5px";
        btnReset.onclick = function() { prosesResetPassword(anggota.id, anggota.nama); };

        tdAksi.appendChild(btnEdit);
        tdAksi.appendChild(btnHapus);
        tdAksi.appendChild(btnReset);

        tr.appendChild(tdNo);
        tr.appendChild(tdNim);
        tr.appendChild(tdNama);
        tr.appendChild(tdEmail);
        tr.appendChild(tdHp);
        tr.appendChild(tdFoto);
        tr.appendChild(tdAksi);
        tbody.appendChild(tr);
    });
    if (!katakunci && !sudahRenderPertama.anggota) {
        sudahRenderPertama.anggota = true;
        animasi.masukDaftar(tbody.querySelectorAll("tr"));
    }
}

function cariDataAnggota() {
    const kata = document.getElementById("input-cari-anggota").value;
    muatDataAnggota(kata);
}

function bukaMtambahAnggota() {
    document.getElementById("modal-anggota-judul").textContent = "Tambah Anggota";
    document.getElementById("anggota-id").value = "";
    document.getElementById("anggota-nim").value = "";
    document.getElementById("anggota-nama").value = "";
    document.getElementById("anggota-email").value = "";
    document.getElementById("anggota-nohp").value = "";
    fotAnggotaBaru = null;
    document.getElementById("preview-foto-anggota").style.display = "none";
    document.getElementById("preview-foto-anggota").src = "";
    document.getElementById("placeholder-foto").style.display = "flex";
    document.getElementById("nama-file-foto").textContent = "";
    document.getElementById("input-file-foto").value = "";
    document.getElementById("modal-anggota").classList.add("tampil");
    animasi.bukaModal("modal-anggota");
}

async function bukaMEditAnggota(anggota) {
    document.getElementById("modal-anggota-judul").textContent = "Edit Anggota";
    document.getElementById("anggota-id").value = anggota.id;
    document.getElementById("anggota-nim").value = anggota.nim;
    document.getElementById("anggota-nama").value = anggota.nama;
    document.getElementById("anggota-email").value = anggota.email || "";
    document.getElementById("anggota-nohp").value = anggota.no_hp || "";
    fotAnggotaBaru = null;
    document.getElementById("nama-file-foto").textContent = "";
    document.getElementById("input-file-foto").value = "";
    if (anggota.foto) {
        const hasilGambar = await eel.get_foto_anggota(anggota.id)();
        if (hasilGambar.status && hasilGambar.data) {
            document.getElementById("preview-foto-anggota").src = hasilGambar.data;
            document.getElementById("preview-foto-anggota").style.display = "block";
            document.getElementById("placeholder-foto").style.display = "none";
        } else {
            document.getElementById("preview-foto-anggota").style.display = "none";
            document.getElementById("placeholder-foto").style.display = "flex";
        }
    } else {
        document.getElementById("preview-foto-anggota").style.display = "none";
        document.getElementById("placeholder-foto").style.display = "flex";
    }
    document.getElementById("modal-anggota").classList.add("tampil");
    animasi.bukaModal("modal-anggota");
}

async function simpanAnggota() {
    const id = document.getElementById("anggota-id").value;
    const nim = document.getElementById("anggota-nim").value.trim();
    const nama = document.getElementById("anggota-nama").value.trim();
    const email = document.getElementById("anggota-email").value.trim();
    const nohp = document.getElementById("anggota-nohp").value.trim();

    if (!nim || !nama) {
        alert("NIM dan Nama wajib diisi!");
        return;
    }
    if (!/^\d{9}$/.test(nim)) {
        alert("NIM harus 9 digit angka");
        return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Format email tidak valid!");
        return;
    }
    if (nohp && (!/^\d+$/.test(nohp) || nohp.length < 10 || nohp.length > 13)) {
        alert("No HP harus berupa angka dan terdiri dari 10-13 digit!");
        return;
    }

    let hasil;
    if (id) {
        hasil = await eel.ubah_anggota(parseInt(id), nim, nama, email, nohp)();
    } else {
        hasil = await eel.tambah_anggota(nim, nama, email, nohp)();
    }

    if (!hasil.status) {
        alert("Gagal: " + hasil.pesan);
        return;
    }

    const idTersimpan = id ? parseInt(id) : hasil.data.id;

    if (fotAnggotaBaru) {
        const hasilGambar = await eel.simpan_foto_anggota(idTersimpan, fotAnggotaBaru)();
        if (!hasilGambar.status) {
            alert("Data tersimpan, tapi foto gagal diupload: " + hasilGambar.pesan);
        }
    }

    alert(hasil.pesan);
    tutupModal("modal-anggota");
    muatDataAnggota();
}

async function hapusAnggota(id, nama) {
    const konfirmasi = confirm("Yakin ingin menghapus anggota \"" + nama + "\"?");
    if (!konfirmasi) return;

    const hasil = await eel.hapus_anggota(id)();
    if (hasil.status) {
        alert(hasil.pesan);
        muatDataAnggota();
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

async function prosesResetPassword(anggotaId, nama) {
    const konfirmasi = confirm("Reset password mahasiswa " + nama + " ke 123456?");
    if (!konfirmasi) return;
    const hasil = await eel.reset_password_mahasiswa(anggotaId)();
    if (hasil.status) {
        alert(hasil.pesan);
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

// ===========================
// UPLOAD GAMBAR ANGGOTA
// ===========================

function previewFotoAnggota(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const tipeValid = ["image/jpeg", "image/jpg", "image/png"];
    if (!tipeValid.includes(file.type)) {
        alert("Hanya file JPG/JPEG/PNG yang diizinkan!");
        input.value = "";
        return;
    }
    if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran file tidak boleh lebih dari 2 MB!");
        input.value = "";
        return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
        fotAnggotaBaru = e.target.result;
        const imgEl = document.getElementById("preview-foto-anggota");
        imgEl.src = fotAnggotaBaru;
        imgEl.style.display = "block";
        document.getElementById("placeholder-foto").style.display = "none";
        document.getElementById("nama-file-foto").textContent = file.name;
    };
    reader.readAsDataURL(file);
}

// ===========================
// TRANSAKSI
// ===========================

