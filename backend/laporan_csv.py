import eel
from mysql.connector import Error
from backend.basis_data import koneksi_db
from backend.keamanan import cek_role

@eel.expose
def export_csv_peminjaman():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    import pandas as pd
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        query = """
            SELECT b.kode_buku AS Kode_Buku, b.judul AS Judul_Buku, b.penulis AS Penulis,
                   a.nim AS NIM, a.nama AS Nama_Anggota,
                   DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS Tgl_Pinjam,
                   DATE_FORMAT(p.tgl_jatuh_tempo, '%Y-%m-%d') AS Jatuh_Tempo,
                   DATE_FORMAT(p.tgl_kembali, '%Y-%m-%d') AS Tgl_Kembali,
                   p.denda AS Denda, p.status AS Status
            FROM peminjaman p
            JOIN buku b ON p.buku_id = b.id
            JOIN anggota a ON p.anggota_id = a.id
            ORDER BY p.id
        """
        cursor.execute(query)
        hasil = cursor.fetchall()
        df = pd.DataFrame(hasil)
        teks_csv = df.to_csv(index=False)
        return {"status": True, "pesan": "Export berhasil", "data": teks_csv}
    except Exception as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def import_csv_buku(teks_csv):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    import pandas as pd
    import io
    hasil_laporan = []
    berhasil = 0
    gagal = 0
    try:
        df = pd.read_csv(io.StringIO(teks_csv), sep=None, engine="python", dtype=str)
        df.columns = df.columns.str.strip().str.lower()
        for kol in ["judul", "penulis"]:
            if kol not in df.columns:
                return {"status": False, "pesan": f"Kolom '{kol}' tidak ditemukan di CSV", "data": None}
        for idx, baris in df.iterrows():
            nomor_baris = idx + 2
            judul = str(baris.get("judul", "")).strip() if pd.notna(baris.get("judul", "")) else ""
            penulis = str(baris.get("penulis", "")).strip() if pd.notna(baris.get("penulis", "")) else ""
            kategori_val = baris.get("kategori", "")
            kategori = str(kategori_val).strip() if pd.notna(kategori_val) else ""
            tahun_val = baris.get("tahun_terbit", "")
            stok_val = baris.get("stok", "0")
            if not judul:
                gagal += 1
                hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - Judul kosong")
                continue
            if not penulis:
                gagal += 1
                hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - Penulis kosong")
                continue
            tahun = None
            if pd.notna(tahun_val) and str(tahun_val).strip():
                try:
                    tahun = int(float(str(tahun_val).strip()))
                    if not (1900 <= tahun <= 2100):
                        raise ValueError()
                except ValueError:
                    gagal += 1
                    hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - Tahun terbit tidak valid ({tahun_val})")
                    continue
            try:
                stok = int(float(str(stok_val).strip())) if pd.notna(stok_val) else 0
                if stok < 0:
                    raise ValueError()
            except ValueError:
                gagal += 1
                hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - Stok tidak valid ({stok_val})")
                continue
            koneksi_i = None
            cursor_i = None
            try:
                koneksi_i = koneksi_db()
                cursor_i = koneksi_i.cursor()
                koneksi_i.start_transaction()
                cursor_i.execute(
                    "INSERT INTO buku (judul, penulis, kategori, tahun_terbit, stok) VALUES (%s, %s, %s, %s, %s)",
                    (judul, penulis, kategori if kategori else None, tahun, stok)
                )
                id_baru = cursor_i.lastrowid
                cursor_i.execute(
                    "UPDATE buku SET kode_buku = CONCAT('BK', LPAD(id, 3, '0')) WHERE id = %s",
                    (id_baru,)
                )
                koneksi_i.commit()
                berhasil += 1
                hasil_laporan.append(f"Baris {nomor_baris}: BERHASIL - {judul}")
            except Error as e:
                if koneksi_i:
                    koneksi_i.rollback()
                if e.errno == 1062:
                    gagal += 1
                    hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - Buku dengan judul dan penulis ini sudah ada")
                else:
                    gagal += 1
                    hasil_laporan.append(f"Baris {nomor_baris}: GAGAL - {str(e)}")
            finally:
                if cursor_i:
                    cursor_i.close()
                if koneksi_i and koneksi_i.is_connected():
                    koneksi_i.close()
        return {
            "status": True,
            "pesan": f"Import selesai: {berhasil} berhasil, {gagal} gagal",
            "data": {"berhasil": berhasil, "gagal": gagal, "laporan": hasil_laporan}
        }
    except Exception as e:
        return {"status": False, "pesan": f"Gagal membaca CSV: {str(e)}", "data": None}

