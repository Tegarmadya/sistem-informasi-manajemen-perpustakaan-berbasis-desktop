import eel
from mysql.connector import Error
from backend.basis_data import koneksi_db
from backend.keamanan import buat_hash, cek_role

@eel.expose
def register_mahasiswa(nim, nama, email, no_hp, password, konfirmasi):
    import re
    nim_val = nim.strip() if nim else ""
    nama_val = nama.strip() if nama else ""
    email_val = email.strip() if email else ""
    no_hp_val = no_hp.strip() if no_hp else ""
    if not nim_val or not nama_val:
        return {"status": False, "pesan": "Nama dan NIM wajib diisi", "data": None}
    if not (nim_val.isdigit() and len(nim_val) == 9):
        return {"status": False, "pesan": "NIM harus 9 digit angka", "data": None}
    if not email_val or not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email_val):
        return {"status": False, "pesan": "Format email tidak valid", "data": None}
    if not no_hp_val or not no_hp_val.isdigit() or not (10 <= len(no_hp_val) <= 13):
        return {"status": False, "pesan": "No HP harus berupa angka dan terdiri dari 10-13 digit", "data": None}
    if not password or len(password) < 6:
        return {"status": False, "pesan": "Password minimal 6 karakter", "data": None}
    if password != konfirmasi:
        return {"status": False, "pesan": "Konfirmasi password tidak cocok", "data": None}

    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)

        cursor.execute("SELECT id FROM anggota WHERE nim = %s", (nim_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "NIM sudah terdaftar di database", "data": None}
        cursor.execute("SELECT id FROM users WHERE username = %s", (nim_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "NIM sudah memiliki akun", "data": None}
        cursor.execute("SELECT id FROM registrasi_pending WHERE nim = %s", (nim_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "NIM sudah terdaftar dan sedang menunggu verifikasi admin", "data": None}

        cursor.execute("SELECT id FROM anggota WHERE LOWER(email) = LOWER(%s)", (email_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "Email sudah digunakan oleh anggota lain", "data": None}
        cursor.execute("SELECT id FROM registrasi_pending WHERE LOWER(email) = LOWER(%s)", (email_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "Email sudah terdaftar pada pengajuan lain", "data": None}

        cursor.execute("SELECT id FROM anggota WHERE no_hp = %s", (no_hp_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "No HP sudah digunakan oleh anggota lain", "data": None}
        cursor.execute("SELECT id FROM registrasi_pending WHERE no_hp = %s", (no_hp_val,))
        if cursor.fetchone():
            return {"status": False, "pesan": "No HP sudah terdaftar pada pengajuan lain", "data": None}

        cursor.execute(
            "INSERT INTO registrasi_pending (nim, nama, email, no_hp, password) VALUES (%s, %s, %s, %s, %s)",
            (nim_val, nama_val, email_val, no_hp_val, buat_hash(password))
        )
        koneksi.commit()
        return {"status": True, "pesan": "Registrasi berhasil! Akun Anda berstatus pending dan menunggu verifikasi admin.", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            return {"status": False, "pesan": "NIM, Email, atau No HP sudah terdaftar", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def get_registrasi_pending():
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": []}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("""
            SELECT id, nim, nama, email, no_hp, status,
                   DATE_FORMAT(tgl_daftar, '%Y-%m-%d %H:%i') AS tgl_daftar
            FROM registrasi_pending
            ORDER BY id ASC
        """)
        return {"status": True, "pesan": "Berhasil", "data": cursor.fetchall()}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": []}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def verifikasi_registrasi(pending_id, aksi):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    if aksi not in ("setujui", "tolak"):
        return {"status": False, "pesan": "Aksi tidak valid", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        koneksi.start_transaction()
        cursor.execute("SELECT * FROM registrasi_pending WHERE id = %s FOR UPDATE", (pending_id,))
        pending = cursor.fetchone()
        if not pending:
            koneksi.rollback()
            return {"status": False, "pesan": "Data registrasi tidak ditemukan", "data": None}

        if aksi == "tolak":
            cursor.execute("DELETE FROM registrasi_pending WHERE id = %s", (pending_id,))
            koneksi.commit()
            return {"status": True, "pesan": f"Registrasi {pending['nama']} ({pending['nim']}) ditolak dan dihapus", "data": None}

        cursor.execute(
            "INSERT INTO anggota (nim, nama, email, no_hp) VALUES (%s, %s, %s, %s)",
            (pending["nim"], pending["nama"], pending["email"], pending["no_hp"])
        )
        id_baru = cursor.lastrowid
        cursor.execute(
            "INSERT INTO users (username, password, role, anggota_id) VALUES (%s, %s, 'mahasiswa', %s)",
            (pending["nim"], pending["password"], id_baru)
        )
        cursor.execute("DELETE FROM registrasi_pending WHERE id = %s", (pending_id,))
        koneksi.commit()
        return {"status": True, "pesan": f"Akun {pending['nama']} ({pending['nim']}) disetujui dan masuk ke database", "data": {"id": id_baru}}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            return {"status": False, "pesan": "NIM atau No HP bentrok dengan data yang sudah ada", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

