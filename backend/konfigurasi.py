import os
import sys

LAMA_PINJAM_HARI = 7
DENDA_PER_HARI = 1000
MAKS_PINJAM_AKTIF = 3
PASSWORD_AWAL = "123456"


if getattr(sys, 'frozen', False):
    APPDATA = os.environ.get('APPDATA', os.path.expanduser('~'))
    UPLOAD_FOLDER = os.path.join(APPDATA, 'PerpustakaanApp', 'uploads')
else:
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'uploads')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
