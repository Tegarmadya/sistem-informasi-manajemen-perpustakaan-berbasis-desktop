import os
import eel
from mysql.connector import Error
from backend.konfigurasi import PASSWORD_AWAL, UPLOAD_FOLDER
from backend.basis_data import koneksi_db
from backend.keamanan import buat_hash, cek_role

@eel.expose
def reset_password_mahasiswa(anggota_id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("UPDATE users SET password = %s WHERE anggota_id = %s", (buat_hash(PASSWORD_AWAL), anggota_id))
        koneksi.commit()
        return {"status": True, "pesan": "Password mahasiswa berhasil direset ke " + PASSWORD_AWAL, "data": None}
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
def get_semua_anggota(kata_kunci=""):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        if kata_kunci:
            query = "SELECT id, nim, nama, email, no_hp, foto FROM anggota WHERE nim LIKE %s OR nama LIKE %s ORDER BY id"
            cari = f"%{kata_kunci}%"
            cursor.execute(query, (cari, cari))
        else:
            query = "SELECT id, nim, nama, email, no_hp, foto FROM anggota ORDER BY id"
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
def tambah_anggota(nim, nama, email, no_hp):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    import re
    if not nim or not nim.strip():
        return {"status": False, "pesan": "NIM wajib diisi", "data": None}
    if not nama or not nama.strip():
        return {"status": False, "pesan": "Nama wajib diisi", "data": None}
    if not (nim.strip().isdigit() and len(nim.strip()) == 9):
        return {"status": False, "pesan": "NIM harus 9 digit angka", "data": None}
    if email and email.strip():
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email.strip()):
            return {"status": False, "pesan": "Format email tidak valid", "data": None}
    if no_hp and no_hp.strip():
        if not no_hp.strip().isdigit() or not (10 <= len(no_hp.strip()) <= 13):
            return {"status": False, "pesan": "No HP harus berupa angka dan terdiri dari 10-13 digit", "data": None}
    email_val = email.strip() if (email and email.strip()) else f"{re.sub(r'[^A-Za-z0-9]', '', nama.strip())}{nim.strip()[-3:]}@gmail.com"
    no_hp_val = no_hp.strip() if (no_hp and no_hp.strip()) else f"0812{nim.strip()}"
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        koneksi.start_transaction()
        query = "INSERT INTO anggota (nim, nama, email, no_hp) VALUES (%s, %s, %s, %s)"
        cursor.execute(query, (nim.strip(), nama.strip(), email_val, no_hp_val))
        id_baru = cursor.lastrowid
        cursor.execute(
            "INSERT INTO users (username, password, role, anggota_id) VALUES (%s, %s, 'mahasiswa', %s)",
            (nim.strip(), buat_hash(PASSWORD_AWAL), id_baru)
        )
        koneksi.commit()
        return {"status": True, "pesan": "Anggota berhasil ditambahkan", "data": {"id": id_baru}}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            pesan_dup = "No HP sudah terdaftar" if "no_hp" in str(e) else "NIM sudah terdaftar"
            return {"status": False, "pesan": pesan_dup, "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def ubah_anggota(id, nim, nama, email, no_hp):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    import re
    if not nim or not nim.strip():
        return {"status": False, "pesan": "NIM wajib diisi", "data": None}
    if not nama or not nama.strip():
        return {"status": False, "pesan": "Nama wajib diisi", "data": None}
    if not (nim.strip().isdigit() and len(nim.strip()) == 9):
        return {"status": False, "pesan": "NIM harus 9 digit angka", "data": None}
    if email and email.strip():
        if not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email.strip()):
            return {"status": False, "pesan": "Format email tidak valid", "data": None}
    if no_hp and no_hp.strip():
        if not no_hp.strip().isdigit() or not (10 <= len(no_hp.strip()) <= 13):
            return {"status": False, "pesan": "No HP harus berupa angka dan terdiri dari 10-13 digit", "data": None}
    email_val = email.strip() if (email and email.strip()) else f"{re.sub(r'[^A-Za-z0-9]', '', nama.strip())}{nim.strip()[-3:]}@gmail.com"
    no_hp_val = no_hp.strip() if (no_hp and no_hp.strip()) else f"0812{nim.strip()}"
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        koneksi.start_transaction()
        query = "UPDATE anggota SET nim=%s, nama=%s, email=%s, no_hp=%s WHERE id=%s"
        cursor.execute(query, (nim.strip(), nama.strip(), email_val, no_hp_val, id))
        cursor.execute("UPDATE users SET username = %s WHERE anggota_id = %s", (nim.strip(), id))
        koneksi.commit()
        return {"status": True, "pesan": "Anggota berhasil diperbarui", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            pesan_dup = "No HP sudah terdaftar" if "no_hp" in str(e) else "NIM sudah terdaftar"
            return {"status": False, "pesan": pesan_dup, "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def hapus_anggota(id):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT foto FROM anggota WHERE id = %s", (id,))
        anggota_data = cursor.fetchone()
        cursor.execute("DELETE FROM anggota WHERE id = %s", (id,))
        koneksi.commit()
        if anggota_data and anggota_data["foto"]:
            path_file = os.path.join(UPLOAD_FOLDER, anggota_data["foto"])
            if os.path.exists(path_file):
                os.remove(path_file)
        return {"status": True, "pesan": "Anggota berhasil dihapus", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1451:
            return {"status": False, "pesan": "Anggota tidak bisa dihapus karena masih ada riwayat peminjaman", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

