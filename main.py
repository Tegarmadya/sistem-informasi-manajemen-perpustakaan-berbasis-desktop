import eel
import os

eel.init("web")

from backend.konfigurasi import UPLOAD_FOLDER
from backend.basis_data import (
    siapkan_tabel_users,
    siapkan_akun_anggota,
    siapkan_kolom_denda,
    siapkan_tabel_registrasi_pending,
)
import backend.keamanan
import backend.autentikasi
import backend.pendaftaran
import backend.anggota
import backend.buku
import backend.peminjaman
import backend.portal_mahasiswa
import backend.dashboard
import backend.gambar
import backend.laporan_csv


if __name__ == "__main__":
    siapkan_tabel_users()
    siapkan_akun_anggota()
    siapkan_kolom_denda()
    siapkan_tabel_registrasi_pending()
    def tutup_aplikasi(halaman, sockets):
        if not sockets:
            os._exit(0)
    eel.start("index.html", size=(1250, 800), shutdown_delay=3.0, port=0, close_callback=tutup_aplikasi)