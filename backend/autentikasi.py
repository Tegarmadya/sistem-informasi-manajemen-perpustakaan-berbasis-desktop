import eel
from mysql.connector import Error
from backend.basis_data import koneksi_db
from backend.keamanan import sesi, buat_hash, cek_hash, cek_role

@eel.expose
def login(username, password):
    if not username or not username.strip() or not password or not password.strip():
        return {"status": False, "pesan": "Username dan password wajib diisi", "data": None}
    u = username.strip()
    p = password.strip()
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        if u == "admin":
            cursor.execute("SELECT id, username, password, role FROM users WHERE username = 'admin'")
            user = cursor.fetchone()
            if not user or not cek_hash(p, user["password"]):
                return {"status": False, "pesan": "Password salah", "data": None}
            sesi["user_id"] = user["id"]
            sesi["username"] = user["username"]
            sesi["role"] = user["role"]
            sesi["anggota_id"] = None
            sesi["nama"] = "Administrator"
            return {"status": True, "pesan": "Login berhasil", "data": {"role": "admin", "nama": "Administrator", "username": "admin"}}
        if not (u.isdigit() and len(u) == 9):
            return {"status": False, "pesan": "NIM harus 9 digit angka", "data": None}
        cursor.execute("""
            SELECT u.id, u.username, u.password, u.role, u.anggota_id, a.nama
            FROM users u
            JOIN anggota a ON u.anggota_id = a.id
            WHERE u.username = %s
        """, (u,))
        user = cursor.fetchone()
        if not user:
            cursor.execute("SELECT id FROM registrasi_pending WHERE nim = %s", (u,))
            if cursor.fetchone():
                return {"status": False, "pesan": "Akun Anda masih pending menunggu verifikasi admin", "data": None}
            return {"status": False, "pesan": "NIM tidak terdaftar. Silakan daftar atau hubungi admin.", "data": None}
        if not cek_hash(p, user["password"]):
            return {"status": False, "pesan": "Password salah", "data": None}
        sesi["user_id"] = user["id"]
        sesi["username"] = user["username"]
        sesi["role"] = user["role"]
        sesi["anggota_id"] = user["anggota_id"]
        sesi["nama"] = user["nama"]
        return {"status": True, "pesan": "Login berhasil", "data": {"role": user["role"], "nama": user["nama"], "username": user["username"]}}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def logout():
    for k in sesi:
        sesi[k] = None
    return {"status": True, "pesan": "Logout berhasil", "data": None}


@eel.expose
def cek_sesi():
    if sesi["role"]:
        return {"status": True, "pesan": "Sesi aktif", "data": {
            "role": sesi["role"], "nama": sesi["nama"], "username": sesi["username"]
        }}
    return {"status": False, "pesan": "Belum login", "data": None}


@eel.expose
def ganti_password(lama, baru, konfirmasi):
    if not cek_role("admin", "mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    if not lama or not baru or not konfirmasi:
        return {"status": False, "pesan": "Semua field wajib diisi", "data": None}
    if len(baru) < 6:
        return {"status": False, "pesan": "Password baru minimal 6 karakter", "data": None}
    if baru != konfirmasi:
        return {"status": False, "pesan": "Konfirmasi password baru tidak cocok", "data": None}
    if baru == lama:
        return {"status": False, "pesan": "Password baru harus berbeda dari password lama", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT password FROM users WHERE id = %s", (sesi["user_id"],))
        user = cursor.fetchone()
        if not user or not cek_hash(lama, user["password"]):
            return {"status": False, "pesan": "Password lama salah", "data": None}
        cursor.execute("UPDATE users SET password = %s WHERE id = %s", (buat_hash(baru), sesi["user_id"]))
        koneksi.commit()
        return {"status": True, "pesan": "Password berhasil diubah", "data": None}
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
def ubah_profil_saya(email, no_hp):
    if not cek_role("mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    anggota_id = sesi.get("anggota_id")
    if not anggota_id:
        return {"status": False, "pesan": "Data anggota tidak ditemukan dalam sesi", "data": None}
    import re
    email_val = email.strip() if email else ""
    no_hp_val = no_hp.strip() if no_hp else ""
    if not email_val or not re.match(r'^[^\s@]+@[^\s@]+\.[^\s@]+$', email_val):
        return {"status": False, "pesan": "Format email tidak valid", "data": None}
    if not no_hp_val or not no_hp_val.isdigit() or not (10 <= len(no_hp_val) <= 13):
        return {"status": False, "pesan": "No HP harus berupa angka dan terdiri dari 10-13 digit", "data": None}
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("UPDATE anggota SET email = %s, no_hp = %s WHERE id = %s", (email_val, no_hp_val, anggota_id))
        koneksi.commit()
        return {"status": True, "pesan": "Profil berhasil diperbarui", "data": None}
    except Error as e:
        if koneksi:
            koneksi.rollback()
        if e.errno == 1062:
            return {"status": False, "pesan": "No HP sudah terdaftar", "data": None}
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

