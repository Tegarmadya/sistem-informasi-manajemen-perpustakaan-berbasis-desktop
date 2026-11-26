import eel
from mysql.connector import Error
from backend.konfigurasi import MAKS_PINJAM_AKTIF, DENDA_PER_HARI
from backend.basis_data import koneksi_db
from backend.keamanan import sesi, cek_role
from backend.peminjaman import hitung_hutang

@eel.expose
def get_ringkasan_saya():
    if not cek_role("mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    anggota_id = sesi.get("anggota_id")
    if not anggota_id:
        return {"status": False, "pesan": "Data anggota tidak ditemukan dalam sesi", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT nim, nama FROM anggota WHERE id = %s", (anggota_id,))
        ang = cursor.fetchone()
        nim = ang["nim"] if ang else sesi.get("username", "")
        nama = ang["nama"] if ang else sesi.get("nama", "")

        hutang = hitung_hutang(cursor, anggota_id)

        cursor.execute("""
            SELECT COUNT(*) AS jml FROM peminjaman
            WHERE anggota_id = %s AND status = 'dipinjam'
        """, (anggota_id,))
        pinjaman_aktif = int(cursor.fetchone()["jml"])

        cursor.execute("""
            SELECT COUNT(*) AS jml FROM peminjaman
            WHERE anggota_id = %s AND status = 'dipinjam' AND tgl_jatuh_tempo < CURDATE()
        """, (anggota_id,))
        jumlah_telat = int(cursor.fetchone()["jml"])

        cursor.execute("""
            SELECT DATE_FORMAT(MIN(tgl_jatuh_tempo), '%Y-%m-%d') AS jt
            FROM peminjaman
            WHERE anggota_id = %s AND status = 'dipinjam'
        """, (anggota_id,))
        row_jt = cursor.fetchone()
        jatuh_tempo_terdekat = row_jt["jt"] if row_jt and row_jt["jt"] else None

        return {
            "status": True,
            "pesan": "Berhasil",
            "data": {
                "nama": nama,
                "nim": nim,
                "total_hutang": hutang["total_hutang"],
                "denda_berjalan": hutang["denda_berjalan"],
                "denda_belum_dibayar": hutang["denda_belum_dibayar"],
                "pinjaman_aktif": pinjaman_aktif,
                "jumlah_telat": jumlah_telat,
                "jatuh_tempo_terdekat": jatuh_tempo_terdekat,
                "maks_pinjam": MAKS_PINJAM_AKTIF
            }
        }
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def get_pinjaman_saya(filter=""):
    if not cek_role("mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    anggota_id = sesi.get("anggota_id")
    if not anggota_id:
        return {"status": False, "pesan": "Data anggota tidak ditemukan dalam sesi", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("""
            SELECT b.kode_buku, b.judul,
                   DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tgl_pinjam,
                   DATE_FORMAT(p.tgl_jatuh_tempo, '%Y-%m-%d') AS tgl_jatuh_tempo,
                   DATE_FORMAT(p.tgl_kembali, '%Y-%m-%d') AS tgl_kembali,
                   p.status,
                   p.denda,
                   p.denda_lunas,
                   DATEDIFF(p.tgl_jatuh_tempo, CURDATE()) AS diff_hari
            FROM peminjaman p
            JOIN buku b ON p.buku_id = b.id
            WHERE p.anggota_id = %s
            ORDER BY p.id DESC
        """, (anggota_id,))
        rows = cursor.fetchall()

        hasil = []
        for r in rows:
            st = r["status"]
            diff = r["diff_hari"]
            if st == "dipinjam":
                if diff is not None and diff < 0:
                    status_tampil = "Telat"
                    sisa_hari = int(diff)
                    denda = abs(int(diff)) * DENDA_PER_HARI
                    status_bayar = "-"
                else:
                    status_tampil = "Dipinjam"
                    sisa_hari = int(diff) if diff is not None else 0
                    denda = 0
                    status_bayar = "-"
            else:
                status_tampil = "Dikembalikan"
                sisa_hari = 0
                denda = int(r["denda"])
                if denda > 0:
                    status_bayar = "Lunas" if r["denda_lunas"] == 1 else "Belum Dibayar"
                else:
                    status_bayar = "-"

            if filter == "aktif" and status_tampil not in ["Dipinjam", "Telat"]:
                continue
            if filter == "telat" and status_tampil != "Telat":
                continue
            if filter == "dikembalikan" and status_tampil != "Dikembalikan":
                continue

            hasil.append({
                "kode_buku": r["kode_buku"],
                "judul": r["judul"],
                "tgl_pinjam": r["tgl_pinjam"],
                "tgl_jatuh_tempo": r["tgl_jatuh_tempo"],
                "tgl_kembali": r["tgl_kembali"],
                "status": status_tampil,
                "sisa_hari": sisa_hari,
                "denda": denda,
                "status_bayar": status_bayar
            })

        return {"status": True, "pesan": "Berhasil", "data": hasil}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": []}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

