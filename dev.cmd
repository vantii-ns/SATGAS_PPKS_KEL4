@echo off
rem ------------------------------------------------------------
rem dev.cmd - Jalankan frontend dev server (vite)
rem Pakai node langsung karena path folder mengandung "&"
rem yang membuat npm/pnpm gagal mem-parsing path.
rem ------------------------------------------------------------
setlocal
cd /d "%~dp0"
echo.
echo   Menjalankan frontend: http://localhost:5173
echo   Tekan Ctrl+C untuk berhenti.
echo.
node "node_modules\vite\bin\vite.js" --host
pause
