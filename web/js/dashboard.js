async function muatDashboard() {
    const hasil = await eel.get_statistik_dashboard()();
    if (hasil.status) {
        const d = hasil.data;
        animasi.hitungNaik(document.getElementById("stat-buku"), d.total_buku, { pemisahRibuan: true });
        animasi.hitungNaik(document.getElementById("stat-anggota"), d.total_anggota, { pemisahRibuan: true });
        animasi.hitungNaik(document.getElementById("stat-dipinjam"), d.sedang_dipinjam, { pemisahRibuan: true });
        animasi.hitungNaik(document.getElementById("stat-telat"), d.total_telat, { pemisahRibuan: true });
        animasi.hitungNaik(document.getElementById("stat-denda"), d.total_denda, { awalan: "Rp ", pemisahRibuan: true });
        animasi.masukDaftar(document.querySelectorAll("#kartu-statistik .kartu-stat"));
    }

    const hasilPopuler = await eel.get_grafik_buku_populer()();
    if (hasilPopuler.status) {
        const ctx = document.getElementById("grafikPopuler").getContext("2d");
        if (grafikPopuler) grafikPopuler.destroy();
        grafikPopuler = new Chart(ctx, {
            type: "bar",
            data: {
                labels: hasilPopuler.data.labels,
                datasets: [{
                    label: "Jumlah Dipinjam",
                    data: hasilPopuler.data.values,
                    backgroundColor: "#2563eb"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }

    const hasilBulan = await eel.get_grafik_peminjaman_per_bulan()();
    if (hasilBulan.status) {
        const ctx2 = document.getElementById("grafikBulan").getContext("2d");
        if (grafikBulan) grafikBulan.destroy();
        grafikBulan = new Chart(ctx2, {
            type: "line",
            data: {
                labels: hasilBulan.data.labels,
                datasets: [{
                    label: "Jumlah Peminjaman",
                    data: hasilBulan.data.values,
                    borderColor: "#2563eb",
                    backgroundColor: "rgba(37,99,235,0.1)",
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    }

    const hasilKategori = await eel.get_grafik_kategori()();
    if (hasilKategori.status) {
        const ctx3 = document.getElementById("grafikKategori").getContext("2d");
        if (grafikKategori) grafikKategori.destroy();
        grafikKategori = new Chart(ctx3, {
            type: "pie",
            data: {
                labels: hasilKategori.data.labels,
                datasets: [{
                    data: hasilKategori.data.values,
                    backgroundColor: ["#2563eb","#22c55e","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#ec4899","#64748b"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom", labels: { font: { size: 11 } } } }
            }
        });
    }
}

// ===========================
// DATA BUKU
// ===========================

