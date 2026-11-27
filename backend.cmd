@echo off
rem ------------------------------------------------------------
rem backend.cmd - Jalankan backend CodeIgniter 4
rem Pastikan XAMPP / MySQL sudah berjalan sebelum menjalankan ini.
rem ------------------------------------------------------------
setlocal
cd /d "%~dp0backend-ppks"
echo.
echo   Menjalankan backend: http://localhost:8080
echo   Tekan Ctrl+C untuk berhenti.
echo.
php spark serve --port 8080
pause
