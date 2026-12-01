async function muatDataBuku(katakunci) {
    katakunci = katakunci || "";
    const hasil = await eel.get_semua_buku(katakunci)();
    const tbody = document.getElementById("tbody-buku");
    tbody.innerHTML = "";

    if (!hasil.status) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "9");
        td.className = "teks-kosong";
        td.textContent = "Gagal memuat data: " + hasil.pesan;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    if (hasil.data.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "9");
        td.className = "teks-kosong";
        td.textContent = "Belum ada data buku.";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    hasil.data.forEach(function(buku, index) {
        const tr = document.createElement("tr");

        const tdNo = document.createElement("td");
        tdNo.textContent = index + 1;

        const tdKode = document.createElement("td");
        tdKode.textContent = buku.kode_buku || "-";

        const tdJudul = document.createElement("td");
        tdJudul.textContent = buku.judul;

        const tdPenulis = document.createElement("td");
        tdPenulis.textContent = buku.penulis;

        const tdKategori = document.createElement("td");
        tdKategori.textContent = buku.kategori || "-";

        const tdTahun = document.createElement("td");
        tdTahun.textContent = buku.tahun_terbit || "-";

        const tdStok = document.createElement("td");
        tdStok.textContent = buku.stok;

        const tdCover = document.createElement("td");
        if (buku.cover) {
            const img = document.createElement("img");
            img.id = "thumb-buku-" + buku.id;
            img.className = "img-thumbnail";
            img.alt = "cover";
            tdCover.appendChild(img);
            eel.get_cover_buku(buku.id)().then(function(res) {
                if (res.status && res.data) {
                    const el = document.getElementById("thumb-buku-" + buku.id);
                    if (el) el.src = res.data;
                }
            });
        } else {
            tdCover.textContent = "-";
        }

        const tdAksi = document.createElement("td");

        const btnEdit = document.createElement("button");
        btnEdit.className = "btn btn-edit";
        btnEdit.textContent = "Edit";
        btnEdit.onclick = function() { bukaMEditBuku(buku); };

        const btnHapus = document.createElement("button");
        btnHapus.className = "btn btn-bahaya";
        btnHapus.textContent = "Hapus";
        btnHapus.style.marginLeft = "5px";
        btnHapus.onclick = function() { hapusBuku(buku.id, buku.judul); };

        tdAksi.appendChild(btnEdit);
        tdAksi.appendChild(btnHapus);

        tr.appendChild(tdNo);
        tr.appendChild(tdKode);
        tr.appendChild(tdJudul);
        tr.appendChild(tdPenulis);
        tr.appendChild(tdKategori);
        tr.appendChild(tdTahun);
        tr.appendChild(tdStok);
        tr.appendChild(tdCover);
        tr.appendChild(tdAksi);
        tbody.appendChild(tr);
    });
    if (!katakunci && !sudahRenderPertama.buku) {
        sudahRenderPertama.buku = true;
        animasi.masukDaftar(tbody.querySelectorAll("tr"));
    }
}

function cariDataBuku() {
    const kata = document.getElementById("input-cari-buku").value;
    muatDataBuku(kata);
}

async function muatPilihanKategoriBuku(nilaiTerpilih) {
    const sel = document.getElementById("buku-kategori");
    if (!sel) return;
    sel.innerHTML = '<option value="">-- Pilih Kategori --</option>';
    try {
        const res = await eel.get_daftar_kategori()();
        const daftar = (res && res.status && Array.isArray(res.data)) ? res.data : [];
        let ada = false;
        daftar.forEach(function(item) {
            const opt = document.createElement("option");
            opt.value = item.kategori;
            opt.textContent = item.kategori;
            sel.appendChild(opt);
            if (nilaiTerpilih && item.kategori.toLowerCase() === String(nilaiTerpilih).toLowerCase()) {
                ada = item.kategori;
            }
        });
        if (nilaiTerpilih && !ada) {
            const optExtra = document.createElement("option");
            optExtra.value = nilaiTerpilih;
            optExtra.textContent = nilaiTerpilih;
            sel.appendChild(optExtra);
            ada = nilaiTerpilih;
        }
        const optBaru = document.createElement("option");
        optBaru.value = "__baru__";
        optBaru.textContent = "+ Kategori baru...";
        sel.appendChild(optBaru);
        sel.value = ada || "";
    } catch (e) {
        const optBaru = document.createElement("option");
        optBaru.value = "__baru__";
        optBaru.textContent = "+ Kategori baru...";
        sel.appendChild(optBaru);
    }
}

function onUbahPilihKategoriBuku() {
    const sel = document.getElementById("buku-kategori");
    const wrap = document.getElementById("wrap-buku-kategori-baru");
    const inp = document.getElementById("buku-kategori-baru");
    const err = document.getElementById("buku-kategori-error");
    if (err) {
        err.textContent = "";
        err.classList.add("hidden");
    }
    if (!sel || !wrap) return;
    if (sel.value === "__baru__") {
        wrap.classList.remove("hidden");
        if (ANIMASI_AKTIF && typeof anime !== "undefined") {
            try {
                anime.remove(wrap);
                anime({ targets: wrap, translateY: [-6, 0], opacity: [0, 1], duration: 220, easing: "easeOutCubic" });
            } catch (e) {}
        }
        if (inp) inp.focus();
    } else {
        wrap.classList.add("hidden");
        if (inp) inp.value = "";
    }
}

async function bukaMtambahBuku() {
    document.getElementById("modal-buku-judul").textContent = "Tambah Buku";
    document.getElementById("buku-id").value = "";
    document.getElementById("buku-judul").value = "";
    document.getElementById("buku-penulis").value = "";
    document.getElementById("buku-tahun").value = "";
    document.getElementById("buku-stok").value = "0";
    document.getElementById("wrap-buku-kategori-baru").classList.add("hidden");
    document.getElementById("buku-kategori-baru").value = "";
    const errKat = document.getElementById("buku-kategori-error");
    if (errKat) { errKat.textContent = ""; errKat.classList.add("hidden"); }
    await muatPilihanKategoriBuku("");
    coverBukuBaru = null;
    document.getElementById("preview-cover-buku").style.display = "none";
    document.getElementById("preview-cover-buku").src = "";
    document.getElementById("placeholder-cover").style.display = "flex";
    document.getElementById("nama-file-cover").textContent = "";
    document.getElementById("input-file-cover").value = "";
    document.getElementById("modal-buku").classList.add("tampil");
    animasi.bukaModal("modal-buku");
}

async function bukaMEditBuku(buku) {
    document.getElementById("modal-buku-judul").textContent = "Edit Buku";
    document.getElementById("buku-id").value = buku.id;
    document.getElementById("buku-judul").value = buku.judul;
    document.getElementById("buku-penulis").value = buku.penulis;
    document.getElementById("buku-tahun").value = buku.tahun_terbit || "";
    document.getElementById("buku-stok").value = buku.stok;
    document.getElementById("wrap-buku-kategori-baru").classList.add("hidden");
    document.getElementById("buku-kategori-baru").value = "";
    const errKat = document.getElementById("buku-kategori-error");
    if (errKat) { errKat.textContent = ""; errKat.classList.add("hidden"); }
    await muatPilihanKategoriBuku(buku.kategori || "");
    coverBukuBaru = null;
    document.getElementById("nama-file-cover").textContent = "";
    document.getElementById("input-file-cover").value = "";
    if (buku.cover) {
        const hasilGambar = await eel.get_cover_buku(buku.id)();
        if (hasilGambar.status && hasilGambar.data) {
            document.getElementById("preview-cover-buku").src = hasilGambar.data;
            document.getElementById("preview-cover-buku").style.display = "block";
            document.getElementById("placeholder-cover").style.display = "none";
        } else {
            document.getElementById("preview-cover-buku").style.display = "none";
            document.getElementById("placeholder-cover").style.display = "flex";
        }
    } else {
        document.getElementById("preview-cover-buku").style.display = "none";
        document.getElementById("placeholder-cover").style.display = "flex";
    }
    document.getElementById("modal-buku").classList.add("tampil");
    animasi.bukaModal("modal-buku");
}

async function simpanBuku() {
    const id = document.getElementById("buku-id").value;
    const judul = document.getElementById("buku-judul").value.trim();
    const penulis = document.getElementById("buku-penulis").value.trim();
    const selKat = document.getElementById("buku-kategori").value;
    const kategoriRaw = selKat === "__baru__" ? document.getElementById("buku-kategori-baru").value : selKat;
    const kategori = kategoriRaw.replace(/\s+/g, " ").trim();
    const errKat = document.getElementById("buku-kategori-error");
    if (errKat) { errKat.textContent = ""; errKat.classList.add("hidden"); }
    const tahun = document.getElementById("buku-tahun").value.trim();
    const stok = document.getElementById("buku-stok").value.trim();

    if (!judul || !penulis) {
        alert("Judul dan Penulis wajib diisi!");
        return;
    }
    if (!kategori || kategori.length > 50) {
        if (errKat) {
            errKat.textContent = !kategori ? "Kategori wajib dipilih atau diisi (1-50 karakter)" : "Kategori maksimal 50 karakter";
            errKat.classList.remove("hidden");
        }
        return;
    }
    if (stok === "" || isNaN(stok) || parseInt(stok) < 0 || !Number.isInteger(parseFloat(stok))) {
        alert("Stok harus berupa angka bulat dan tidak boleh negatif!");
        return;
    }
    if (tahun && (isNaN(tahun) || parseInt(tahun) < 1900 || parseInt(tahun) > new Date().getFullYear())) {
        alert("Tahun terbit tidak valid! (1900 s/d " + new Date().getFullYear() + ")");
        return;
    }

    let hasil;
    if (id) {
        hasil = await eel.ubah_buku(parseInt(id), judul, penulis, kategori, tahun ? parseInt(tahun) : null, parseInt(stok))();
    } else {
        hasil = await eel.tambah_buku(judul, penulis, kategori, tahun ? parseInt(tahun) : null, parseInt(stok))();
    }

    if (!hasil.status) {
        alert("Gagal: " + hasil.pesan);
        return;
    }

    const idTersimpan = id ? parseInt(id) : hasil.data.id;

    if (coverBukuBaru) {
        const hasilGambar = await eel.simpan_cover_buku(idTersimpan, coverBukuBaru)();
        if (!hasilGambar.status) {
            alert("Data tersimpan, tapi cover gagal diupload: " + hasilGambar.pesan);
        }
    }

    alert(hasil.pesan);
    tutupModal("modal-buku");
    muatDataBuku();
}

async function hapusBuku(id, judul) {
    const konfirmasi = confirm("Yakin ingin menghapus buku \"" + judul + "\"?");
    if (!konfirmasi) return;

    const hasil = await eel.hapus_buku(id)();
    if (hasil.status) {
        alert(hasil.pesan);
        muatDataBuku();
    } else {
        alert("Gagal: " + hasil.pesan);
    }
}

// ===========================
// UPLOAD GAMBAR BUKU
// ===========================

function previewCoverBuku(input) {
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
        coverBukuBaru = e.target.result;
        const imgEl = document.getElementById("preview-cover-buku");
        imgEl.src = coverBukuBaru;
        imgEl.style.display = "block";
        document.getElementById("placeholder-cover").style.display = "none";
        document.getElementById("nama-file-cover").textContent = file.name;
    };
    reader.readAsDataURL(file);
}

// ===========================
// DATA ANGGOTA
// ===========================

