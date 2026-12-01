import os
import eel
from mysql.connector import Error
from backend.konfigurasi import UPLOAD_FOLDER
from backend.basis_data import koneksi_db
from backend.keamanan import cek_role

@eel.expose
def get_semua_buku(kata_kunci=""):
    if not cek_role("admin", "mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        if kata_kunci:
            query = """
                SELECT id, kode_buku, judul, penulis, kategori, tahun_terbit, stok, cover
                FROM buku
                WHERE judul LIKE %s OR penulis LIKE %s OR kode_buku LIKE %s
                ORDER BY id
            """
            cari = f"%{kata_kunci}%"
            cursor.execute(query, (cari, cari, cari))
        else:
            query = "SELECT id, kode_buku, judul, penulis, kategori, tahun_terbit, stok, cover FROM buku ORDER BY id"
            cursor.execute(query)
        hasil = cursor.fetchall()
        return {"status": True, "pesan": "Berhasil", "data": hasil}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": []}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def get_katalog_buku(kata_kunci="", kategori="", sembunyikan_habis=False, batas=30):
    if not cek_role("admin", "mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None, "total_cocok": 0}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)

        kunci = str(kata_kunci).strip() if kata_kunci else ""
        kat = str(kategori).strip() if kategori else ""
        sembunyi = bool(sembunyikan_habis)
        try:
            lim = int(batas)
        except (ValueError, TypeError):
            lim = 30

        kondisi = []
        params = []

        if kunci:
            kondisi.append("(b.judul LIKE %s OR b.penulis LIKE %s OR b.kode_buku LIKE %s)")
            cari = f"%{kunci}%"
            params.extend([cari, cari, cari])

        if kat:
            kondisi.append("b.kategori = %s")
            params.append(kat)

        if sembunyi:
            kondisi.append("b.stok > 0")

        where_clause = ("WHERE " + " AND ".join(kondisi)) if kondisi else ""

        count_query = f"SELECT COUNT(*) AS total FROM buku b {where_clause}"
        cursor.execute(count_query, params)
        total_cocok = int(cursor.fetchone()["total"])

        data_query = f"""
            SELECT b.id, b.kode_buku, b.judul, b.penulis, b.kategori, b.tahun_terbit, b.stok,
                   (
                       SELECT DATE_FORMAT(MIN(p.tgl_jatuh_tempo), '%Y-%m-%d')
                       FROM peminjaman p
                       WHERE p.buku_id = b.id AND p.status = 'dipinjam'
                   ) AS jatuh_tempo_min
            FROM buku b
            {where_clause}
            ORDER BY b.judul ASC
            LIMIT %s
        """
        cursor.execute(data_query, params + [lim])
        rows = cursor.fetchall()

        hasil = []
        for r in rows:
            stok_val = int(r["stok"])
            tersedia = stok_val > 0
            tersedia_lagi = None if tersedia else (str(r["jatuh_tempo_min"]) if r["jatuh_tempo_min"] else None)
            hasil.append({
                "id": r["id"],
                "kode_buku": r["kode_buku"],
                "judul": r["judul"],
                "penulis": r["penulis"],
                "kategori": r["kategori"],
                "tahun_terbit": r["tahun_terbit"],
                "stok": stok_val,
                "tersedia": tersedia,
                "tersedia_lagi_sekitar": tersedia_lagi
            })

        return {
            "status": True,
            "pesan": "Berhasil",
            "data": hasil,
            "total_cocok": total_cocok
        }
    except Error as e:
        return {"status": False, "pesan": str(e), "data": [], "total_cocok": 0}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


def normalisasi_teks_kategori(kategori_raw):
    teks = " ".join(str(kategori_raw or "").split())
    if len(teks) == 0:
        return False, "Kategori wajib diisi", None
    if len(teks) > 50:
        return False, "Kategori maksimal 50 karakter", None
    return True, "", teks


def cocokan_kategori_db(cursor, kategori_bersih):
    cursor.execute("SELECT kategori FROM buku WHERE LOWER(kategori) = LOWER(%s) LIMIT 1", (kategori_bersih,))
    row = cursor.fetchone()
    return row[0] if row else kategori_bersih


@eel.expose
def get_daftar_kategori():
    if not cek_role("admin", "mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = """
            SELECT kategori,
                   COUNT(id) AS jumlah_judul,
                   SUM(CASE WHEN stok > 0 THEN 1 ELSE 0 END) AS jumlah_tersedia
            FROM buku
            WHERE kategori IS NOT NULL AND kategori != ''
            GROUP BY kategori
            ORDER BY LOWER(kategori) ASC
        """
        cursor.execute(query)
        rows = cursor.fetchall()
        hasil = []
        for r in rows:
            hasil.append({
                "kategori": r["kategori"],
                "jumlah_judul": int(r["jumlah_judul"]),
                "jumlah_tersedia": int(r["jumlah_tersedia"]) if r["jumlah_tersedia"] else 0
            })
        return {"status": True, "pesan": "Berhasil", "data": hasil}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": []}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def tambah_buku(judul, penulis, kategori, tahun_terbit, stok):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    ok_kat, pesan_kat, kat_bersih = normalisasi_teks_kategori(kategori)
    if not ok_kat:
        return {"status": False, "pesan": pesan_kat, "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        koneksi.start_transaction()
        kat_final = cocokan_kategori_db(cursor, kat_bersih)
        query_insert = "INSERT INTO buku (judul, penulis, kategori, tahun_terbit, stok) VALUES (%s, %s, %s, %s, %s)"
        cursor.execute(query_insert, (judul, penulis, kat_final, tahun_terbit, stok))
        id_baru = cursor.lastrowid
        query_kode = "UPDATE buku SET kode_buku = CONCAT('BK', LPAD(id, 3, '0')) WHERE id = %s"
        cursor.execute(query_kode, (id_baru,))
        koneksi.commit()
        return {"status": True, "pesan": "Buku berhasil ditambahkan", "data": {"id": id_baru}}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            return {"status": False, "pesan": "Buku dengan judul dan penulis yang sama sudah ada", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def ubah_buku(id, judul, penulis, kategori, tahun_terbit, stok):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    ok_kat, pesan_kat, kat_bersih = normalisasi_teks_kategori(kategori)
    if not ok_kat:
        return {"status": False, "pesan": pesan_kat, "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        kat_final = cocokan_kategori_db(cursor, kat_bersih)
        query = "UPDATE buku SET judul=%s, penulis=%s, kategori=%s, tahun_terbit=%s, stok=%s WHERE id=%s"
        cursor.execute(query, (judul, penulis, kat_final, tahun_terbit, stok, id))
        koneksi.commit()
        return {"status": True, "pesan": "Buku berhasil diperbarui", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            return {"status": False, "pesan": "Buku dengan judul dan penulis yang sama sudah ada", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def hapus_buku(id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT cover FROM buku WHERE id = %s", (id,))
        buku_data = cursor.fetchone()
        cursor.execute("DELETE FROM buku WHERE id = %s", (id,))
        koneksi.commit()
        if buku_data and buku_data["cover"]:
            path_file = os.path.join(UPLOAD_FOLDER, buku_data["cover"])
            if os.path.exists(path_file):
                os.remove(path_file)
        return {"status": True, "pesan": "Buku berhasil dihapus", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1451:
            return {"status": False, "pesan": "Buku tidak bisa dihapus karena masih ada riwayat peminjaman", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

