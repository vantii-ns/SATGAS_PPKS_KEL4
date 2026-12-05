@echo off
title Backend PPKS - localhost:8080

echo ============================================================
echo   Satgas PPKS UINSA - Backend CodeIgniter 4
echo   URL: http://localhost:8080
echo ============================================================
echo.

:: Pindah ke folder backend (path relatif dari lokasi script ini)
cd /d "%~dp0backend-ppks"

:: Pastikan folder writable/session ada (diperlukan CI4)
if not exist "writable\session" mkdir "writable\session"
if not exist "writable\cache"   mkdir "writable\cache"
if not exist "writable\logs"    mkdir "writable\logs"
if not exist "writable\uploads" mkdir "writable\uploads"

:: Deteksi PHP dari PATH (kompatibel Laragon, XAMPP, atau instalasi lain)
where php >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: PHP tidak ditemukan di PATH.
    echo.
    echo Laragon: Tambahkan C:\laragon\bin\php\php-x.x.x\  ke PATH
    echo XAMPP  : Tambahkan C:\xampp\php\                    ke PATH
    echo.
    pause
    exit /b 1
)

echo Menggunakan PHP dari PATH:
where php
echo.
echo Tekan Ctrl+C untuk menghentikan server.
echo Pastikan MySQL sudah aktif sebelum menjalankan ini.
echo.

php -S 0.0.0.0:8080 -t public public/index.php

pause