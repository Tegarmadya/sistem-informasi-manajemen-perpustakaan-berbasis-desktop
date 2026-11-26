import eel
from mysql.connector import Error
from backend.konfigurasi import DENDA_PER_HARI
from backend.basis_data import koneksi_db
from backend.keamanan import cek_role

@eel.expose
def get_statistik_dashboard():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS total FROM buku")
        total_buku = int(cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(*) AS total FROM anggota")
        total_anggota = int(cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(*) AS total FROM peminjaman WHERE status = 'dipinjam'")
        sedang_dipinjam = int(cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(*) AS total FROM peminjaman WHERE status = 'dipinjam' AND tgl_jatuh_tempo < CURDATE()")
        total_telat = int(cursor.fetchone()["total"])

        cursor.execute("""
            SELECT
              COALESCE(SUM(CASE WHEN status = 'dikembalikan' AND denda > 0 AND denda_lunas = 0 THEN denda ELSE 0 END), 0) +
              COALESCE(SUM(CASE WHEN status = 'dipinjam' AND tgl_jatuh_tempo < CURDATE() THEN DATEDIFF(CURDATE(), tgl_jatuh_tempo) * %s ELSE 0 END), 0)
              AS total
            FROM peminjaman
        """, (DENDA_PER_HARI,))
        total_denda = int(cursor.fetchone()["total"])

        return {
            "status": True,
            "pesan": "Berhasil",
            "data": {
                "total_buku": total_buku,
                "total_anggota": total_anggota,
                "sedang_dipinjam": sedang_dipinjam,
                "total_telat": total_telat,
                "total_denda": total_denda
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
def get_grafik_buku_populer():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = """
            SELECT b.judul, COUNT(p.id) AS jumlah
            FROM peminjaman p
            JOIN buku b ON p.buku_id = b.id
            GROUP BY b.id, b.judul
            ORDER BY jumlah DESC
            LIMIT 5
        """
        cursor.execute(query)
        hasil = cursor.fetchall()
        labels = [baris["judul"] for baris in hasil]
        values = [int(baris["jumlah"]) for baris in hasil]
        return {"status": True, "pesan": "Berhasil", "data": {"labels": labels, "values": values}}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def get_grafik_peminjaman_per_bulan():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = """
            SELECT DATE_FORMAT(tgl_pinjam, '%Y-%m') AS bulan, COUNT(*) AS jumlah
            FROM peminjaman
            WHERE tgl_pinjam >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 11 MONTH), '%Y-%m-01')
            GROUP BY bulan
            ORDER BY bulan
        """
        cursor.execute(query)
        hasil = cursor.fetchall()

        from datetime import date

        bulan_map = {}
        for baris in hasil:
            bulan_map[baris["bulan"]] = int(baris["jumlah"])

        labels = []
        values = []
        hari_ini = date.today()
        nama_bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
                      "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]
        for i in range(11, -1, -1):
            bulan_ke = (hari_ini.month - i - 1) % 12 + 1
            tahun_ke = hari_ini.year + ((hari_ini.month - i - 1) // 12)
            kunci = f"{tahun_ke:04d}-{bulan_ke:02d}"
            labels.append(f"{nama_bulan[bulan_ke - 1]} {tahun_ke}")
            values.append(bulan_map.get(kunci, 0))

        return {"status": True, "pesan": "Berhasil", "data": {"labels": labels, "values": values}}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def get_grafik_kategori():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = """
            SELECT COALESCE(kategori, 'Tanpa Kategori') AS kategori, COUNT(*) AS jumlah
            FROM buku
            GROUP BY kategori
            ORDER BY jumlah DESC
        """
        cursor.execute(query)
        hasil = cursor.fetchall()
        labels = [baris["kategori"] for baris in hasil]
        values = [int(baris["jumlah"]) for baris in hasil]
        return {"status": True, "pesan": "Berhasil", "data": {"labels": labels, "values": values}}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

