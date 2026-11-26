async function eksporCSVPeminjaman() {
    const hasil = await eel.export_csv_peminjaman()();
    if (!hasil.status) {
        alert("Gagal export: " + hasil.pesan);
        return;
    }
    const isi = "\ufeff" + hasil.data;
    const blob = new Blob([isi], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "riwayat_peminjaman.csv";
    a.click();
    URL.revokeObjectURL(url);
}

function imporCSVBuku(input) {
    if (!input.files || !input.files[0]) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = async function(e) {
        const teks = e.target.result;
        const hasil = await eel.import_csv_buku(teks)();
        document.getElementById("laporan-import").style.display = "block";
        document.getElementById("ringkasan-import").textContent = hasil.pesan;
        const detailEl = document.getElementById("detail-import");
        detailEl.innerHTML = "";
        if (hasil.status && hasil.data && hasil.data.laporan) {
            hasil.data.laporan.forEach(function(baris) {
                const p = document.createElement("p");
                p.textContent = baris;
                p.style.color = baris.includes("BERHASIL") ? "#15803d" : "#dc2626";
                detailEl.appendChild(p);
            });
        } else if (!hasil.status) {
            const p = document.createElement("p");
            p.textContent = hasil.pesan;
            p.style.color = "#dc2626";
            detailEl.appendChild(p);
        }
        input.value = "";
        if (hasil.status) muatDataBuku();
    };
    reader.readAsText(file);
}

function unduhTemplatCSV() {
    const template = "judul,penulis,kategori,tahun_terbit,stok\nContoh Judul Buku,Nama Penulis,Pemrograman,2022,5\n";
    const isi = "\ufeff" + template;
    const blob = new Blob([isi], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_import_buku.csv";
    a.click();
    URL.revokeObjectURL(url);
}

