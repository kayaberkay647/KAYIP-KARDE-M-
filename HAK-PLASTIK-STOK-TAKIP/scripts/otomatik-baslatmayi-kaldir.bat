@echo off
chcp 65001 >nul
title HAK PLASTİK STOK TAKİP - Otomatik başlatmayı kaldır
net session >nul 2>&1
if errorlevel 1 (
  echo   Bu dosyaya sağ tıklayıp "Yönetici olarak çalıştır" seçin.
  pause
  exit /b 1
)
schtasks /end /tn "HAK PLASTIK STOK TAKIP" >nul 2>&1
schtasks /delete /tn "HAK PLASTIK STOK TAKIP" /f >nul 2>&1
rem Arka planda çalışan uygulamayı kapat
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"name='node.exe'\" | Where-Object { $_.CommandLine -like '*server\index.js*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>&1
echo   Otomatik başlatma kaldırıldı ve arka plandaki uygulama kapatıldı.
echo   Verileriniz silinmedi. Uygulamayı istediğiniz zaman baslat.bat ile açabilirsiniz.
pause
