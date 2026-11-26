import datetime
import os
import mysql.connector
from backend.keamanan import buat_hash
from backend.konfigurasi import PASSWORD_AWAL

def koneksi_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="db_perpustakaan"
    )

def escape_str(val):
    return str(val).replace("\\", "\\\\").replace("'", "\\'").replace("\r", "\\r").replace("\n", "\\n")

def buat_file_sql():
    today = datetime.date.today()
    conn = koneksi_db()
    cursor = conn.cursor()

    tables = ["buku", "anggota", "users", "peminjaman"]
    
    header = (
        "-- Database  : db_perpustakaan (Sistem Peminjaman Buku Perpustakaan)\n"
        "-- Tabel     : buku, anggota, peminjaman, users\n"
        "-- Akun      : admin / admin123 ; mahasiswa: username = NIM (9 digit), password awal 123456\n"
        "-- Tanggal   : data peminjaman memakai tanggal relatif (CURDATE), jadi status Telat/Dipinjam tetap valid saat diimpor\n"
        "-- Cara pakai: nyalakan MySQL di XAMPP, phpMyAdmin -> Import -> pilih file ini -> Go\n"
        "-- Peringatan: file ini menghapus dan membuat ulang tabel di db_perpustakaan\n\n"
    )

    init_sql = (
        "CREATE DATABASE IF NOT EXISTS db_perpustakaan DEFAULT CHARACTER SET utf8mb4;\n"
        "USE db_perpustakaan;\n\n"
        "SET FOREIGN_KEY_CHECKS = 0;\n"
        "DROP TABLE IF EXISTS peminjaman, users, anggota, buku;\n"
        "SET FOREIGN_KEY_CHECKS = 1;\n\n"
    )

    create_table_sqls = []
    for t in tables:
        cursor.execute(f"SHOW CREATE TABLE `{t}`")
        create_table_sqls.append(cursor.fetchone()[1] + ";\n\n")

    insert_sqls = []
    insert_counts = {}

    for t in tables:
        cursor.execute(f"SELECT * FROM `{t}` ORDER BY id")
        cols = [col[0] for col in cursor.description]
        rows = cursor.fetchall()
        insert_counts[t] = len(rows)

        formatted_rows = []
        for r in rows:
            r_vals = list(r)
            if t == "users":
                role_idx = cols.index("role")
                uname_idx = cols.index("username")
                pwd_idx = cols.index("password")
                if r_vals[role_idx] == "admin" or r_vals[uname_idx] == "admin":
                    r_vals[pwd_idx] = buat_hash("admin123")
                else:
                    r_vals[pwd_idx] = buat_hash(PASSWORD_AWAL)
            
            row_items = []
            for idx, val in enumerate(r_vals):
                col_name = cols[idx]
                if t == "peminjaman" and col_name in ["tgl_pinjam", "tgl_jatuh_tempo", "tgl_kembali"]:
                    if val is None:
                        row_items.append("NULL")
                    else:
                        diff = (val - today).days
                        if diff < 0:
                            row_items.append(f"CURDATE() - INTERVAL {-diff} DAY")
                        elif diff > 0:
                            row_items.append(f"CURDATE() + INTERVAL {diff} DAY")
                        else:
                            row_items.append("CURDATE()")
                elif val is None:
                    row_items.append("NULL")
                elif isinstance(val, (int, float)):
                    row_items.append(str(val))
                else:
                    row_items.append(f"'{escape_str(val)}'")
            formatted_rows.append("(" + ", ".join(row_items) + ")")
        
        insert_statement = f"INSERT INTO {t} (" + ", ".join(cols) + ") VALUES\n" + ",\n".join(formatted_rows) + ";\n\n"
        insert_sqls.append(insert_statement)

    cursor.close()
    conn.close()

    full_sql = header + init_sql + "".join(create_table_sqls) + "".join(insert_sqls)

    with open("perpustakaan.sql", "w", encoding="utf-8") as f:
        f.write(full_sql)

    return insert_counts

if __name__ == "__main__":
    counts = buat_file_sql()
    size = os.path.getsize("perpustakaan.sql")
    print("HASIL PEMBUATAN perpustakaan.sql:")
    for t, c in counts.items():
        print(f"  {t}: {c} baris INSERT")
    print(f"Ukuran file: {size} bytes")
