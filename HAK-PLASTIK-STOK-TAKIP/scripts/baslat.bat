@echo off
chcp 65001 >nul
setlocal EnableExtensions
title HAK PLASTİK STOK TAKİP
cd /d "%~dp0.."

rem Uygulama zaten çalışıyorsa (ör. otomatik başlatma) yalnızca tarayıcıyı aç
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://localhost:8080/api/durum | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
  echo   Uygulama zaten çalışıyor, tarayıcı açılıyor...
  start "" http://localhost:8080
  timeout /t 3 >nul
  exit /b 0
)

if not exist node_modules (
  echo   Önce scripts klasöründeki kurulum.bat dosyasını çalıştırın.
  pause
  exit /b 1
)

start "" cmd /c "timeout /t 3 >nul & start http://localhost:8080"
node server\index.js
echo.
echo   Uygulama kapandı.
pause
