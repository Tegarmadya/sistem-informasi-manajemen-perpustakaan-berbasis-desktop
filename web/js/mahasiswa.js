async function muatCoverDenganCache(bukuId, imgEl, placeholderEl) {
    if (cacheCoverBuku[bukuId] !== undefined) {
        if (cacheCoverBuku[bukuId]) {
            imgEl.src = cacheCoverBuku[bukuId];
            imgEl.style.display = "block";
            if (placeholderEl) placeholderEl.style.display = "none";
        } else {
            imgEl.style.display = "none";
            if (placeholderEl) placeholderEl.style.display = "flex";
        }
        return;
    }
    const res = await eel.get_cover_buku(bukuId)();
    if (res && res.status && res.data) {
        cacheCoverBuku[bukuId] = res.data;
        imgEl.src = res.data;
        imgEl.style.display = "block";
        if (placeholderEl) placeholderEl.style.display = "none";
    } else {
        cacheCoverBuku[bukuId] = null;
        imgEl.style.display = "none";
        if (placeholderEl) placeholderEl.style.display = "flex";
    }
}

async function muatBerandaMahasiswa() {
    const resRingkasan = await eel.get_ringkasan_saya()();
    if (resRingkasan && resRingkasan.status && resRingkasan.data) {
        const d = resRingkasan.data;
        const elSapa = document.getElementById("mhs-banner-sapaan");
        if (elSapa) elSapa.textContent = "Halo, " + d.nama;

        const elNim = document.getElementById("mhs-banner-nim");
        if (elNim) elNim.textContent = "NIM: " + d.nim;

        const elStatus = document.getElementById("mhs-banner-status");
        if (elStatus) {
            if (d.total_hutang === 0) {
                elStatus.textContent = "Tidak ada hutang denda, kamu aman";
            } else {
                elStatus.textContent = "Ada hutang denda Rp " + d.total_hutang.toLocaleString("id-ID");
            }
        }

        const alertPeringatan = document.getElementById("mhs-banner-peringatan");
        if (alertPeringatan) {
            if (d.total_hutang > 0 || d.jumlah_telat > 0) {
                alertPeringatan.classList.remove("hidden");
            } else {
                alertPeringatan.classList.add("hidden");
            }
        }

        const elHutang = document.getElementById("mhs-stat-hutang");
        if (elHutang) {
            if (d.total_hutang === 0) {
                elHutang.textContent = "Tidak ada hutang";
                elHutang.className = "mhs-teks-hijau";
                delete elHutang.dataset.animNilai;
            } else {
                elHutang.className = "mhs-teks-merah";
                animasi.hitungNaik(elHutang, d.total_hutang, { awalan: "Rp ", pemisahRibuan: true });
            }
        }

        const elAktif = document.getElementById("mhs-stat-aktif");
        if (elAktif) elAktif.textContent = d.pinjaman_aktif + " dari " + d.maks_pinjam;

        const elProgres = document.getElementById("mhs-stat-progres");
        if (elProgres) {
            const persen = Math.min(100, Math.round((d.pinjaman_aktif / (d.maks_pinjam || 1)) * 100));
            animasi.progresBar(elProgres, persen);
        }

        const elTelat = document.getElementById("mhs-stat-telat");
        if (elTelat) animasi.hitungNaik(elTelat, d.jumlah_telat, { pemisahRibuan: false });

        const elJatuh = document.getElementById("mhs-stat-jatuh-tempo");
        if (elJatuh) elJatuh.textContent = d.jatuh_tempo_terdekat || "-";
        animasi.masukDaftar(document.querySelectorAll("#mhs-grid-stat .kartu-stat"));
    }

    const resAktif = await eel.get_pinjaman_saya("aktif")();
    const containerPinjam = document.getElementById("mhs-sedang-pinjam-list");
    if (containerPinjam) {
        containerPinjam.innerHTML = "";
        if (!resAktif.status || !resAktif.data || resAktif.data.length === 0) {
            const pKosong = document.createElement("p");
            pKosong.className = "teks-kosong";
            pKosong.textContent = "Kamu belum meminjam buku";
            containerPinjam.appendChild(pKosong);
        } else {
            const items = resAktif.data.slice(0, 5);
            items.forEach(function(item) {
                const kartu = document.createElement("div");
                kartu.className = "mhs-kartu-kecil";

                const hJudul = document.createElement("h4");
                hJudul.textContent = item.judul;

                const pJatuh = document.createElement("p");
                pJatuh.textContent = "Jatuh Tempo: " + (item.tgl_jatuh_tempo || "-");

                const badge = document.createElement("span");
                if (item.sisa_hari < 0) {
                    badge.className = "badge badge-telat";
                    badge.textContent = "telat " + Math.abs(item.sisa_hari) + " hari";
                } else {
                    badge.className = "badge badge-dipinjam";
                    badge.textContent = "sisa " + item.sisa_hari + " hari";
                }

                kartu.appendChild(hJudul);
                kartu.appendChild(pJatuh);
                kartu.appendChild(badge);
                containerPinjam.appendChild(kartu);
            });
        }
    }

    const resKat = await eel.get_daftar_kategori()();
    const containerChips = document.getElementById("mhs-kategori-chips");
    if (containerChips) {
        containerChips.innerHTML = "";
        if (resKat && resKat.status && resKat.data) {
            resKat.data.forEach(function(item) {
                const chip = document.createElement("button");
                chip.className = "mhs-chip";
                chip.textContent = item.kategori + " (" + item.jumlah_tersedia + ")";
                chip.onclick = function() {
                    bukaKatalogDenganKategori(item.kategori);
                };
                containerChips.appendChild(chip);
            });
        }
    }

    const resRak = await eel.get_katalog_buku("", "", true, 6)();
    const containerRak = document.getElementById("mhs-rak-buku-list");
    if (containerRak) {
        containerRak.innerHTML = "";
        if (!resRak.status || !resRak.data || resRak.data.length === 0) {
            const pKosong = document.createElement("p");
            pKosong.className = "teks-kosong";
            pKosong.textContent = "Tidak ada buku tersedia saat ini";
            containerRak.appendChild(pKosong);
        } else {
            resRak.data.forEach(function(buku) {
                const item = document.createElement("div");
                item.className = "mhs-rak-item";

                const img = document.createElement("img");
                img.className = "mhs-rak-cover";
                img.style.display = "none";

                const ph = document.createElement("div");
                ph.className = "mhs-rak-cover";
                ph.textContent = "📖";

                muatCoverDenganCache(buku.id, img, ph);

                const jdl = document.createElement("div");
                jdl.className = "mhs-rak-judul";
                jdl.textContent = buku.judul;

                const pnl = document.createElement("div");
                pnl.className = "mhs-rak-penulis";
                pnl.textContent = buku.penulis;

                const badge = document.createElement("span");
                badge.className = "badge badge-dikembalikan";
                badge.textContent = "Stok: " + buku.stok;

                item.appendChild(img);
                item.appendChild(ph);
                item.appendChild(jdl);
                item.appendChild(pnl);
                item.appendChild(badge);
                containerRak.appendChild(item);
            });
        }
    }
}

function bukaKatalogDenganKategori(kategori) {
    bukaHalaman("mhs-katalog");
    const sel = document.getElementById("mhs-katalog-kategori");
    if (sel) {
        sel.value = kategori;
    }
    muatKatalogMahasiswa();
}

function onInputKatalogCari() {
    clearTimeout(debounceKatalogTimer);
    debounceKatalogTimer = setTimeout(function() {
        muatKatalogMahasiswa();
    }, 300);
}

async function muatKatalogMahasiswa() {
    const selectKat = document.getElementById("mhs-katalog-kategori");
    const pilihanLama = selectKat ? selectKat.value : "";

    const resKat = await eel.get_daftar_kategori()();
    if (selectKat && resKat && resKat.status && resKat.data) {
        selectKat.innerHTML = '<option value="">Semua Kategori</option>';
        resKat.data.forEach(function(k) {
            const opt = document.createElement("option");
            opt.value = k.kategori;
            opt.textContent = k.kategori + " (" + k.jumlah_judul + ")";
            selectKat.appendChild(opt);
        });
        selectKat.value = pilihanLama;
    }

    const kataKunci = (document.getElementById("mhs-katalog-cari").value || "").trim();
    const kategori = selectKat ? selectKat.value : "";
    const sembunyi = document.getElementById("mhs-katalog-sembunyi").checked;

    const resBuku = await eel.get_katalog_buku(kataKunci, kategori, sembunyi, 30)();
    const grid = document.getElementById("mhs-katalog-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const totalCocok = (resBuku && resBuku.total_cocok !== undefined) ? resBuku.total_cocok : 0;
    const listBuku = (resBuku && resBuku.data) ? resBuku.data : [];
    const elCounter = document.getElementById("mhs-katalog-counter");
    if (elCounter) {
        elCounter.textContent = "Menampilkan " + listBuku.length + " dari " + totalCocok + " buku";
    }

    if (listBuku.length === 0) {
        const pKosong = document.createElement("p");
        pKosong.className = "teks-kosong";
        pKosong.style.gridColumn = "1 / -1";
        pKosong.textContent = "Buku tidak ditemukan";
        grid.appendChild(pKosong);
        return;
    }

    listBuku.forEach(function(buku) {
        const kartu = document.createElement("div");
        kartu.className = "mhs-buku-kartu" + (buku.stok <= 0 ? " stok-habis" : "");

        const wrapCover = document.createElement("div");
        wrapCover.className = "mhs-buku-cover-wrap";

        const img = document.createElement("img");
        img.className = "mhs-buku-cover-img";
        img.style.display = "none";

        const ph = document.createElement("div");
        ph.className = "mhs-buku-cover-placeholder";
        ph.textContent = "📖";

        wrapCover.appendChild(img);
        wrapCover.appendChild(ph);
        muatCoverDenganCache(buku.id, img, ph);

        const kode = document.createElement("span");
        kode.className = "mhs-kode-buku";
        kode.textContent = buku.kode_buku;

        const judul = document.createElement("h4");
        judul.className = "mhs-judul-buku";
        judul.textContent = buku.judul;

        const penulis = document.createElement("p");
        penulis.className = "mhs-penulis-buku";
        penulis.textContent = buku.penulis;

        const meta = document.createElement("p");
        meta.className = "mhs-meta-buku";
        meta.textContent = (buku.kategori || "-") + " • " + (buku.tahun_terbit || "-");

        const badge = document.createElement("span");
        if (buku.stok > 0) {
            badge.className = "badge badge-dikembalikan";
            badge.textContent = "Tersedia - stok " + buku.stok;
        } else {
            badge.className = "badge badge-telat";
            let txt = "Stok Habis";
            if (buku.tersedia_lagi_sekitar) {
                txt += " (Perkiraan tersedia: " + buku.tersedia_lagi_sekitar + ")";
            }
            badge.textContent = txt;
        }

        kartu.appendChild(wrapCover);
        kartu.appendChild(kode);
        kartu.appendChild(judul);
        kartu.appendChild(penulis);
        kartu.appendChild(meta);
        kartu.appendChild(badge);
        grid.appendChild(kartu);
    });
    if (!kata && !kat && !sembunyi && !sudahRenderPertama.katalog) {
        sudahRenderPertama.katalog = true;
        animasi.masukDaftar(grid.querySelectorAll(".mhs-buku-kartu"));
    }
}

function ubahFilterPinjamanSaya(filter) {
    filterMhsPinjaman = filter;
    const tabs = [
        { id: "mhs-tab-pinjam-semua", val: "" },
        { id: "mhs-tab-pinjam-aktif", val: "aktif" },
        { id: "mhs-tab-pinjam-telat", val: "telat" },
        { id: "mhs-tab-pinjam-dikembalikan", val: "dikembalikan" }
    ];
    tabs.forEach(function(t) {
        const btn = document.getElementById(t.id);
        if (btn) {
            if (t.val === filter) {
                btn.classList.add("aktif");
            } else {
                btn.classList.remove("aktif");
            }
        }
    });
    muatPinjamanSaya();
}

async function muatPinjamanSaya() {
    const res = await eel.get_pinjaman_saya(filterMhsPinjaman)();
    const tbody = document.getElementById("mhs-tbody-pinjaman");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (!res.status || !res.data || res.data.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.setAttribute("colspan", "10");
        td.className = "teks-kosong";
        td.textContent = "Tidak ada data pinjaman";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    res.data.forEach(function(p, index) {
        const tr = document.createElement("tr");

        const tdNo = document.createElement("td");
        tdNo.textContent = index + 1;

        const tdKode = document.createElement("td");
        tdKode.textContent = p.kode_buku;

        const tdJudul = document.createElement("td");
        tdJudul.textContent = p.judul;

        const tdPinjam = document.createElement("td");
        tdPinjam.textContent = p.tgl_pinjam || "-";

        const tdJatuh = document.createElement("td");
        tdJatuh.textContent = p.tgl_jatuh_tempo || "-";

        const tdKembali = document.createElement("td");
        tdKembali.textContent = p.tgl_kembali || "-";

        const tdSisa = document.createElement("td");
        if (p.status === "Dikembalikan") {
            tdSisa.textContent = "-";
        } else if (p.sisa_hari < 0) {
            tdSisa.textContent = "Telat " + Math.abs(p.sisa_hari) + " hari";
            tdSisa.style.color = "#ef4444";
            tdSisa.style.fontWeight = "600";
        } else {
            tdSisa.textContent = p.sisa_hari + " hari";
        }

        const tdDenda = document.createElement("td");
        tdDenda.textContent = p.denda > 0 ? "Rp " + p.denda.toLocaleString("id-ID") : "-";

        const tdStatus = document.createElement("td");
        const badgeStatus = document.createElement("span");
        if (p.status === "Telat") {
            badgeStatus.className = "badge badge-telat";
            badgeStatus.textContent = "Telat";
        } else if (p.status === "Dipinjam") {
            badgeStatus.className = "badge badge-dipinjam";
            badgeStatus.textContent = "Dipinjam";
        } else {
            badgeStatus.className = "badge badge-dikembalikan";
            badgeStatus.textContent = "Dikembalikan";
        }
        tdStatus.appendChild(badgeStatus);

        const tdBayar = document.createElement("td");
        if (p.status_bayar === "Lunas") {
            const badgeBayar = document.createElement("span");
            badgeBayar.className = "badge badge-dikembalikan";
            badgeBayar.textContent = "Lunas";
            tdBayar.appendChild(badgeBayar);
        } else if (p.status_bayar === "Belum Dibayar") {
            const badgeBayar = document.createElement("span");
            badgeBayar.className = "badge badge-telat";
            badgeBayar.textContent = "Belum Dibayar";
            tdBayar.appendChild(badgeBayar);
        } else {
            tdBayar.textContent = "-";
        }

        tr.appendChild(tdNo);
        tr.appendChild(tdKode);
        tr.appendChild(tdJudul);
        tr.appendChild(tdPinjam);
        tr.appendChild(tdJatuh);
        tr.appendChild(tdKembali);
        tr.appendChild(tdSisa);
        tr.appendChild(tdDenda);
        tr.appendChild(tdStatus);
        tr.appendChild(tdBayar);
        tbody.appendChild(tr);
    });
    if (!filterMhsPinjaman && !sudahRenderPertama.pinjaman) {
        sudahRenderPertama.pinjaman = true;
        animasi.masukDaftar(tbody.querySelectorAll("tr"));
    }
}

function renderAvatarProfilSaya(nama, fotoDataUrl) {
    const wadah = document.getElementById("mhs-profil-avatar");
    if (!wadah) return;
    wadah.innerHTML = "";
    if (fotoDataUrl) {
        const img = document.createElement("img");
        img.src = fotoDataUrl;
        img.alt = "Foto Profil";
        wadah.appendChild(img);
    } else {
        const div = document.createElement("div");
        div.className = "mhs-avatar-besar";
        div.textContent = (nama || "?").trim().charAt(0).toUpperCase() || "?";
        wadah.appendChild(div);
    }
}

async function muatProfilSaya() {
    resetTombolMata();
    document.getElementById("mhs-pass-lama").value = "";
    document.getElementById("mhs-pass-baru").value = "";
    document.getElementById("mhs-pass-konfirmasi").value = "";
    document.getElementById("mhs-nama-file-foto").textContent = "";
    document.getElementById("mhs-input-foto").value = "";

    const res = await eel.get_profil_saya()();
    if (!res || !res.status || !res.data) {
        alert("Gagal memuat profil: " + (res ? res.pesan : "Error"));
        return;
    }
    const d = res.data;
    document.getElementById("mhs-profil-nama").textContent = d.nama;
    document.getElementById("mhs-profil-nim").textContent = "NIM: " + d.nim;
    document.getElementById("mhs-profil-email-teks").textContent = "Email: " + (d.email || "-");
    document.getElementById("mhs-profil-hp-teks").textContent = "No. HP: " + (d.no_hp || "-");
    document.getElementById("mhs-edit-email").value = d.email || "";
    document.getElementById("mhs-edit-nohp").value = d.no_hp || "";
    renderAvatarProfilSaya(d.nama, d.foto_data_url);
}

function pilihFotoProfilSaya(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
        alert("Format file harus JPG atau PNG!");
        event.target.value = "";
        return;
    }
    if (file.size > 2 * 1024 * 1024) {
        alert("Ukuran foto maksimal 2MB!");
        event.target.value = "";
        return;
    }
    document.getElementById("mhs-nama-file-foto").textContent = file.name;
    const reader = new FileReader();
    reader.onload = async function(e) {
        const dataUrl = e.target.result;
        const res = await eel.simpan_foto_profil_saya(dataUrl)();
        if (res && res.status) {
            const nama = document.getElementById("mhs-profil-nama").textContent;
            renderAvatarProfilSaya(nama, dataUrl);
            alert(res.pesan);
        } else {
            alert("Gagal menyimpan foto: " + (res ? res.pesan : "Error"));
        }
    };
    reader.readAsDataURL(file);
}

async function simpanProfilSaya() {
    const email = document.getElementById("mhs-edit-email").value.trim();
    const nohp = document.getElementById("mhs-edit-nohp").value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Format email tidak valid!");
        return;
    }
    if (!/^\d{10,13}$/.test(nohp)) {
        alert("No HP harus berupa angka 10-13 digit!");
        return;
    }
    const res = await eel.ubah_profil_saya(email, nohp)();
    if (res && res.status) {
        document.getElementById("mhs-profil-email-teks").textContent = "Email: " + email;
        document.getElementById("mhs-profil-hp-teks").textContent = "No. HP: " + nohp;
        alert(res.pesan);
    } else {
        alert("Gagal: " + (res ? res.pesan : "Error"));
    }
}

async function simpanPasswordMahasiswa() {
    const lama = document.getElementById("mhs-pass-lama").value;
    const baru = document.getElementById("mhs-pass-baru").value;
    const konfirmasi = document.getElementById("mhs-pass-konfirmasi").value;
    if (!lama || !baru || !konfirmasi) {
        alert("Semua field password wajib diisi");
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
    const res = await eel.ganti_password(lama, baru, konfirmasi)();
    if (res && res.status) {
        alert(res.pesan);
        document.getElementById("mhs-pass-lama").value = "";
        document.getElementById("mhs-pass-baru").value = "";
        document.getElementById("mhs-pass-konfirmasi").value = "";
        resetTombolMata();
    } else {
        alert("Gagal: " + (res ? res.pesan : "Error"));
    }
}

