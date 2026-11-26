import hashlib
import secrets

sesi = {"user_id": None, "username": None, "role": None, "anggota_id": None, "nama": None}


def buat_hash(password):
    salt = secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100000)
    return salt + "$" + h.hex()


def cek_hash(password, tersimpan):
    try:
        salt, h = tersimpan.split("$", 1)
        h_baru = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100000)
        return h_baru.hex() == h
    except Exception:
        return False


def cek_role(*role_diizinkan):
    return sesi["role"] in role_diizinkan

