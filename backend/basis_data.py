import mysql.connector
from mysql.connector import Error
import mysql.connector.plugins.mysql_native_password
import mysql.connector.plugins.caching_sha2_password
import mysql.connector.locales.eng.client_error
from backend.konfigurasi import PASSWORD_AWAL
from backend.keamanan import buat_hash

def koneksi_db():
    return mysql.connector.connect(
        host="127.0.0.1",
        port=3306,
        user="root",
        password="",
        database="db_perpustakaan",
        use_pure=True
    )


def siapkan_tabel_users():
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(200) NOT NULL,
                role ENUM('admin','mahasiswa') NOT NULL,
                anggota_id INT NULL UNIQUE,
                FOREIGN KEY (anggota_id) REFERENCES anggota(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        koneksi.commit()
        cursor.execute("SELECT COUNT(*) AS jml FROM users WHERE username = 'admin'")
        if cursor.fetchone()[0] == 0:
            cursor.execute(
                "INSERT INTO users (username, password, role) VALUES (%s, %s, 'admin')",
                ("admin", buat_hash("admin123"))
            )
            koneksi.commit()
    except Error:
        if koneksi:
            koneksi.rollback()
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


def siapkan_akun_anggota():
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("""
            SELECT a.id, a.nim FROM anggota a
            WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.anggota_id = a.id)
        """)
        anggota_baru = cursor.fetchall()
        for row in anggota_baru:
            cursor.execute(
                "INSERT IGNORE INTO users (username, password, role, anggota_id) VALUES (%s, %s, 'mahasiswa', %s)",
                (row[1], buat_hash(PASSWORD_AWAL), row[0])
            )
        koneksi.commit()
    except Error:
        if koneksi:
            koneksi.rollback()
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


def siapkan_kolom_denda():
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("""
            SELECT COUNT(*) FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'peminjaman' AND COLUMN_NAME = 'denda_lunas'
        """)
        if cursor.fetchone()[0] == 0:
            cursor.execute("ALTER TABLE peminjaman ADD denda_lunas TINYINT NOT NULL DEFAULT 0")
            koneksi.commit()
    except Error:
        if koneksi:
            koneksi.rollback()
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()


def siapkan_tabel_registrasi_pending():
    koneksi = None
    cursor = None
    try:
        koneksi = koneksi_db()
        cursor = koneksi.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS registrasi_pending (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nim VARCHAR(15) NOT NULL UNIQUE,
                nama VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                no_hp VARCHAR(15) NOT NULL UNIQUE,
                password VARCHAR(200) NOT NULL,
                status ENUM('pending') NOT NULL DEFAULT 'pending',
                tgl_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        """)
        koneksi.commit()
    except Error:
        if koneksi:
            koneksi.rollback()
    finally:
        if cursor:
            cursor.close()
        if koneksi and koneksi.is_connected():
            koneksi.close()

