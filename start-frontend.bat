@echo off
title Frontend PPKS - localhost:8443

echo ============================================================
echo   Satgas PPKS UINSA - Frontend Vite
echo   URL: http://localhost:8443
echo ============================================================
echo.

:: Pindah ke folder root project (path relatif dari lokasi script ini)
cd /d "%~dp0"

:: Periksa apakah npm tersedia
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm tidak ditemukan di PATH.
    echo Pastikan Node.js sudah terinstal: https://nodejs.org
    echo.
    pause
    exit /b 1
)

:: Periksa apakah node_modules ada
if not exist "node_modules" (
    echo node_modules belum ada. Menjalankan npm install...
    npm install
    echo.
)

echo Menggunakan npm dari PATH:
where npm
echo.
echo Tekan Ctrl+C untuk menghentikan server.
echo.

npm run dev

pause
