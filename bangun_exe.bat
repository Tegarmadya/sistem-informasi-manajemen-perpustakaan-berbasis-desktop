@echo off
taskkill /F /IM main.exe 2>nul
if exist build rmdir /S /Q build
if exist dist rmdir /S /Q dist
if exist main.spec del /Q main.spec
.\.venv\Scripts\python.exe -m PyInstaller --clean --noconsole --onefile --add-data "web;web" main.py
