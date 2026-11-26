import os
import base64
import eel
from mysql.connector import Error
from backend.konfigurasi import UPLOAD_FOLDER
from backend.basis_data import koneksi_db
from backend.keamanan import sesi, cek_role

def validasi_gambar(data_url):
    if not data_url or "," not in data_url:
        return (False, "Data gambar tidak valid", None)
    try:
        _, encoded = data_url.split(",", 1)
        data_bytes = base64.b64decode(encoded, validate=True)
    except Exception:
        return (False, "Data gambar tidak valid", None)
    if len(data_bytes) > 2 * 1024 * 1024:
        return (False, "Ukuran gambar melebihi 2 MB", None)
    if data_bytes[:3] == b"\xff\xd8\xff":
        ekstensi = "jpg"
    elif data_bytes[:8] == b"\x89PNG\r\n\x1a\n":
        ekstensi = "png"
    else:
        return (False, "File bukan gambar JPG/PNG yang valid", None)
    return (True, data_bytes, ekstensi)


@eel.expose
def simpan_cover_buku(buku_id, data_url):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    ok, hasil, ekstensi = validasi_gambar(data_url)
    if not ok:
        return {"status": False, "pesan": hasil, "data": None}
    data_bytes = hasil
    nama_file = f"buku_{buku_id}.{ekstensi}"
    path_file = os.path.join(UPLOAD_FOLDER, nama_file)
    path_tmp = path_file + ".tmp"
    koneksi = None
    cursor = None
    try:
        with open(path_tmp, "wb") as f:
            f.write(data_bytes)
        try:
            koneksi = koneksi_db()
            cursor = koneksi.cursor()
            cursor.execute("UPDATE buku SET cover = %s WHERE id = %s", (nama_file, buku_id))
            koneksi.commit()
        except Error as e:
            if koneksi:
                koneksi.rollback()
            if os.path.exists(path_tmp):
                os.remove(path_tmp)
            return {"status": False, "pesan": str(e), "data": None}
        finally:
            if cursor:
                cursor.close()
            if koneksi and koneksi.is_connected():
                koneksi.close()
        os.replace(path_tmp, path_file)
        for ext in ["jpg", "jpeg", "png"]:
            path_lama = os.path.join(UPLOAD_FOLDER, f"buku_{buku_id}.{ext}")
            if path_lama != path_file and os.path.exists(path_lama):
                os.remove(path_lama)
        return {"status": True, "pesan": "Cover berhasil disimpan", "data": None}
    except Exception as e:
        if os.path.exists(path_tmp):
            os.remove(path_tmp)
        return {"status": False, "pesan": str(e), "data": None}


@eel.expose
def get_cover_buku(buku_id):
    if not cek_role("admin", "mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    import base64
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT cover FROM buku WHERE id = %s", (buku_id,))
        hasil = cursor.fetchone()
        if not hasil or not hasil["cover"]:
            return {"status": True, "pesan": "Tidak ada cover", "data": None}
        path_file = os.path.join(UPLOAD_FOLDER, hasil["cover"])
        if not os.path.exists(path_file):
            return {"status": True, "pesan": "File tidak ditemukan", "data": None}
        ekstensi = hasil["cover"].rsplit(".", 1)[-1].lower()
        mime = "image/jpeg" if ekstensi in ["jpg", "jpeg"] else "image/png"
        with open(path_file, "rb") as f:
            data_bytes = f.read()
        encoded = base64.b64encode(data_bytes).decode("utf-8")
        data_url = f"data:{mime};base64,{encoded}"
        return {"status": True, "pesan": "Berhasil", "data": data_url}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    except Exception as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def simpan_foto_anggota(anggota_id, data_url):
    if not cek_role("admin"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    ok, hasil, ekstensi = validasi_gambar(data_url)
    if not ok:
        return {"status": False, "pesan": hasil, "data": None}
    data_bytes = hasil
    nama_file = f"anggota_{anggota_id}.{ekstensi}"
    path_file = os.path.join(UPLOAD_FOLDER, nama_file)
    path_tmp = path_file + ".tmp"
    koneksi = None
    cursor = None
    try:
        with open(path_tmp, "wb") as f:
            f.write(data_bytes)
        try:
            koneksi = koneksi_db()
            cursor = koneksi.cursor()
            cursor.execute("UPDATE anggota SET foto = %s WHERE id = %s", (nama_file, anggota_id))
            koneksi.commit()
        except Error as e:
            if koneksi:
                koneksi.rollback()
            if os.path.exists(path_tmp):
                os.remove(path_tmp)
            return {"status": False, "pesan": str(e), "data": None}
        finally:
            if cursor:
                cursor.close()
            if koneksi and koneksi.is_connected():
                koneksi.close()
        os.replace(path_tmp, path_file)
        for ext in ["jpg", "jpeg", "png"]:
            path_lama = os.path.join(UPLOAD_FOLDER, f"anggota_{anggota_id}.{ext}")
            if path_lama != path_file and os.path.exists(path_lama):
                os.remove(path_lama)
        return {"status": True, "pesan": "Foto berhasil disimpan", "data": None}
    except Exception as e:
        if os.path.exists(path_tmp):
            os.remove(path_tmp)
        return {"status": False, "pesan": str(e), "data": None}


@eel.expose
def get_profil_saya():
    if not cek_role("mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    anggota_id = sesi.get("anggota_id")
    if not anggota_id:
        return {"status": False, "pesan": "Data anggota tidak ditemukan dalam sesi", "data": None}
    import base64
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT id, nim, nama, email, no_hp, foto FROM anggota WHERE id = %s", (anggota_id,))
        ang = cursor.fetchone()
        if not ang:
            return {"status": False, "pesan": "Data anggota tidak ditemukan", "data": None}
        foto_data_url = None
        if ang.get("foto"):
            path_file = os.path.join(UPLOAD_FOLDER, ang["foto"])
            if os.path.exists(path_file):
                ekstensi = ang["foto"].rsplit(".", 1)[-1].lower()
                mime = "image/jpeg" if ekstensi in ["jpg", "jpeg"] else "image/png"
                with open(path_file, "rb") as f:
                    encoded = base64.b64encode(f.read()).decode("utf-8")
                foto_data_url = f"data:{mime};base64,{encoded}"
        return {
            "status": True,
            "pesan": "Berhasil",
            "data": {
                "id": ang["id"],
                "nim": ang["nim"],
                "nama": ang["nama"],
                "email": ang["email"] or "",
                "no_hp": ang["no_hp"] or "",
                "foto": ang["foto"],
                "foto_data_url": foto_data_url,
            }
        }
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    except Exception as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


@eel.expose
def simpan_foto_profil_saya(data_url):
    if not cek_role("mahasiswa"):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    anggota_id = sesi.get("anggota_id")
    if not anggota_id:
        return {"status": False, "pesan": "Data anggota tidak ditemukan dalam sesi", "data": None}
    ok, hasil, ekstensi = validasi_gambar(data_url)
    if not ok:
        return {"status": False, "pesan": hasil, "data": None}
    data_bytes = hasil
    nama_file = f"anggota_{anggota_id}.{ekstensi}"
    path_file = os.path.join(UPLOAD_FOLDER, nama_file)
    path_tmp = path_file + ".tmp"
    koneksi = None
    cursor = None
    try:
        with open(path_tmp, "wb") as f:
            f.write(data_bytes)
        try:
            koneksi = koneksi_db()
            cursor = koneksi.cursor()
            cursor.execute("UPDATE anggota SET foto = %s WHERE id = %s", (nama_file, anggota_id))
            koneksi.commit()
        except Error as e:
            if koneksi:
                koneksi.rollback()
            if os.path.exists(path_tmp):
                os.remove(path_tmp)
            return {"status": False, "pesan": str(e), "data": None}
        finally:
            if cursor:
                cursor.close()
            if koneksi and koneksi.is_connected():
                koneksi.close()
        os.replace(path_tmp, path_file)
        for ext in ["jpg", "jpeg", "png"]:
            path_lama = os.path.join(UPLOAD_FOLDER, f"anggota_{anggota_id}.{ext}")
            if path_lama != path_file and os.path.exists(path_lama):
                os.remove(path_lama)
        return {"status": True, "pesan": "Foto profil berhasil disimpan", "data": {"foto": nama_file}}
    except Exception as e:
        if os.path.exists(path_tmp):
            os.remove(path_tmp)
        return {"status": False, "pesan": str(e), "data": None}


@eel.expose
def get_foto_anggota(anggota_id):
    if not (cek_role("admin") or (cek_role("mahasiswa") and anggota_id == sesi.get("anggota_id"))):
        return {"status": False, "pesan": "Akses ditolak", "data": None}
    import base64
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor(dictionary=True)
        cursor.execute("SELECT foto FROM anggota WHERE id = %s", (anggota_id,))
        hasil = cursor.fetchone()
        if not hasil or not hasil["foto"]:
            return {"status": True, "pesan": "Tidak ada foto", "data": None}
        path_file = os.path.join(UPLOAD_FOLDER, hasil["foto"])
        if not os.path.exists(path_file):
            return {"status": True, "pesan": "File tidak ditemukan", "data": None}
        ekstensi = hasil["foto"].rsplit(".", 1)[-1].lower()
        mime = "image/jpeg" if ekstensi in ["jpg", "jpeg"] else "image/png"
        with open(path_file, "rb") as f:
            data_bytes = f.read()
        encoded = base64.b64encode(data_bytes).decode("utf-8")
        data_url = f"data:{mime};base64,{encoded}"
        return {"status": True, "pesan": "Berhasil", "data": data_url}
    except Error as e:
        return {"status": False, "pesan": str(e), "data": None}
    except Exception as e:
        return {"status": False, "pesan": str(e), "data": None}
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

