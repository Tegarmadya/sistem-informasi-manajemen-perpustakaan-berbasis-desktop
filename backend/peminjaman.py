import eel
from mysql.connector import Error
from backend.konfigurasi import LAMA_PINJAM_HARI, DENDA_PER_HARI, MAKS_PINJAM_AKTIF
from backend.basis_data import koneksi_db
from backend.keamanan import cek_role

def hitung_hutang(cursor, anggota_id):
    cursor.execute("""
        SELECT COALESCE(SUM(DATEDIFF(CURDATE(), tgl_jatuh_tempo) * %s), 0) AS denda_berjalan
        FROM peminjaman
        WHERE anggota_id = %s AND status = 'dipinjam' AND tgl_jatuh_tempo < CURDATE()
    """, (DENDA_PER_HARI, anggota_id))
    row1 = cursor.fetchone()
    denda_berjalan = int(row1[0] if isinstance(row1, (tuple, list)) else row1["denda_berjalan"])

    cursor.execute("""
        SELECT COALESCE(SUM(denda), 0) AS denda_belum_dibayar
        FROM peminjaman
        WHERE anggota_id = %s AND status = 'dikembalikan' AND denda > 0 AND denda_lunas = 0
    """, (anggota_id,))
    row2 = cursor.fetchone()
    denda_belum_dibayar = int(row2[0] if isinstance(row2, (tuple, list)) else row2["denda_belum_dibayar"])

    total_hutang = int(denda_berjalan + denda_belum_dibayar)
    return {
        "total_hutang": total_hutang,
        "denda_berjalan": denda_berjalan,
        "denda_belum_dibayar": denda_belum_dibayar
    }


@eel.expose
def get_buku_tersedia():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = "SELECT id, kode_buku, judul, penulis, stok FROM buku WHERE stok > 0 ORDER BY judul"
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
def get_semua_peminjaman(status=""):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        if status == "dipinjam":
            kondisi = "WHERE p.status = 'dipinjam' AND p.tgl_jatuh_tempo >= CURDATE()"
        elif status == "telat":
            kondisi = "WHERE p.status = 'dipinjam' AND p.tgl_jatuh_tempo < CURDATE()"
        elif status == "dikembalikan":
            kondisi = "WHERE p.status = 'dikembalikan'"
        else:
            kondisi = ""
        query = f"""
            SELECT p.id, b.kode_buku, b.judul, a.nim, a.nama,
                   DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tgl_pinjam,
                   DATE_FORMAT(p.tgl_jatuh_tempo, '%Y-%m-%d') AS tgl_jatuh_tempo,
                   DATE_FORMAT(p.tgl_kembali, '%Y-%m-%d') AS tgl_kembali,
                   CASE
                     WHEN p.status = 'dipinjam' AND p.tgl_jatuh_tempo < CURDATE()
                       THEN DATEDIFF(CURDATE(), p.tgl_jatuh_tempo) * {DENDA_PER_HARI}
                     WHEN p.status = 'dipinjam'
                       THEN 0
                     ELSE p.denda
                   END AS denda,
                   p.status,
                   CASE
                     WHEN p.status = 'dipinjam' AND p.tgl_jatuh_tempo < CURDATE() THEN 'telat'
                     ELSE p.status
                   END AS status_tampil,
                   CASE
                     WHEN p.status = 'dikembalikan' AND p.denda > 0 AND p.denda_lunas = 1 THEN 'Lunas'
                     WHEN p.status = 'dikembalikan' AND p.denda > 0 AND p.denda_lunas = 0 THEN 'Belum Dibayar'
                     ELSE '-'
                   END AS status_bayar,
                   p.denda_lunas
            FROM peminjaman p
            JOIN buku b ON p.buku_id = b.id
            JOIN anggota a ON p.anggota_id = a.id
            {kondisi}
            ORDER BY p.id DESC
        """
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
def pinjam_buku(anggota_id, buku_id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        koneksi.start_transaction()

        hutang = hitung_hutang(cursor, anggota_id)
        if hutang["total_hutang"] > 0:
            koneksi.rollback()
            nominal = f"{hutang['total_hutang']:,}".replace(",", ".")
            return {"status": False, "pesan": f"Anggota masih punya hutang denda Rp {nominal}", "data": None}

        query_cek_telat = """
            SELECT COUNT(*) AS jml FROM peminjaman
            WHERE anggota_id = %s AND status = 'dipinjam' AND tgl_jatuh_tempo < CURDATE()
        """
        cursor.execute(query_cek_telat, (anggota_id,))
        cek_telat = cursor.fetchone()
        if cek_telat["jml"] > 0:
            koneksi.rollback()
            return {"status": False, "pesan": "Anggota masih memiliki buku yang telat dikembalikan", "data": None}

        query_cek_aktif = """
            SELECT COUNT(*) AS jml FROM peminjaman
            WHERE anggota_id = %s AND status = 'dipinjam'
        """
        cursor.execute(query_cek_aktif, (anggota_id,))
        cek_aktif = cursor.fetchone()
        if cek_aktif["jml"] >= MAKS_PINJAM_AKTIF:
            koneksi.rollback()
            return {"status": False, "pesan": f"Anggota sudah meminjam {MAKS_PINJAM_AKTIF} buku (batas maksimal)", "data": None}

        query_kurangi_stok = "UPDATE buku SET stok = stok - 1 WHERE id = %s AND stok > 0"
        cursor.execute(query_kurangi_stok, (buku_id,))
        if cursor.rowcount == 0:
            koneksi.rollback()
            return {"status": False, "pesan": "Stok buku habis atau buku tidak ditemukan", "data": None}

        query_insert = """
            INSERT INTO peminjaman (buku_id, anggota_id, tgl_pinjam, tgl_jatuh_tempo, status)
            VALUES (%s, %s, CURDATE(), DATE_ADD(CURDATE(), INTERVAL %s DAY), 'dipinjam')
        """
        cursor.execute(query_insert, (buku_id, anggota_id, LAMA_PINJAM_HARI))
        koneksi.commit()
        return {"status": True, "pesan": "Peminjaman berhasil dicatat", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def kembalikan_buku(peminjaman_id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        koneksi.start_transaction()

        query_cek = "SELECT buku_id, status FROM peminjaman WHERE id = %s"
        cursor.execute(query_cek, (peminjaman_id,))
        data = cursor.fetchone()
        if not data:
            koneksi.rollback()
            return {"status": False, "pesan": "Data peminjaman tidak ditemukan", "data": None}
        if data["status"] == "dikembalikan":
            koneksi.rollback()
            return {"status": False, "pesan": "Buku sudah dikembalikan sebelumnya", "data": None}

        query_update = """
            UPDATE peminjaman
            SET status = 'dikembalikan',
                tgl_kembali = CURDATE(),
                denda = GREATEST(DATEDIFF(CURDATE(), tgl_jatuh_tempo), 0) * %s
            WHERE id = %s
        """
        cursor.execute(query_update, (DENDA_PER_HARI, peminjaman_id))

        query_stok = "UPDATE buku SET stok = stok + 1 WHERE id = %s"
        cursor.execute(query_stok, (data["buku_id"],))

        koneksi.commit()
        return {"status": True, "pesan": "Buku berhasil dikembalikan", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def bayar_denda(peminjaman_id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT id, status, denda, denda_lunas FROM peminjaman WHERE id = %s", (peminjaman_id,))
        data = cursor.fetchone()
        if not data:
            return {"status": False, "pesan": "Data peminjaman tidak ditemukan", "data": None}
        if data["status"] != "dikembalikan":
            return {"status": False, "pesan": "Denda hanya bisa dibayar setelah buku dikembalikan", "data": None}
        if int(data["denda"]) <= 0:
            return {"status": False, "pesan": "Peminjaman ini tidak memiliki denda", "data": None}
        if data["denda_lunas"] == 1:
            return {"status": False, "pesan": "Denda peminjaman ini sudah lunas", "data": None}

        cursor.execute("UPDATE peminjaman SET denda_lunas = 1 WHERE id = %s", (peminjaman_id,))
        koneksi.commit()
        return {"status": True, "pesan": "Denda berhasil dibayar", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

