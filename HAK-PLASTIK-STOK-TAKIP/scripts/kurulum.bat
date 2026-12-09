@echo off
chcp 65001 >nul
setlocal EnableExtensions
title HAK PLASTİK STOK TAKİP - Kurulum
cd /d "%~dp0.."
set "APPDIR=%CD%"

echo.
echo   HAK PLASTİK STOK TAKİP - KURULUM
echo   =================================
echo.

where node >nul 2>nul
if errorlevel 1 goto :nonode
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 goto :oldnode
for /f "delims=" %%v in ('node -p "process.versions.node"') do set "NODEVER=%%v"
echo   Node.js %NODEVER% bulundu.
echo.

echo   Gerekli paketler yükleniyor. Bu adım için internet gerekir, yalnızca bir kez yapılır...
call npm install --omit=dev --no-audit --no-fund
if errorlevel 1 goto :npmfail
echo.
echo   Paketler yüklendi.
echo.

net session >nul 2>&1
if errorlevel 1 goto :noadmin

echo   Güvenlik duvarı izni ekleniyor (telefonlar ve diğer bilgisayarlar bağlanabilsin)...
netsh advfirewall firewall delete rule name="HAK PLASTIK STOK TAKIP" >nul 2>&1
netsh advfirewall firewall add rule name="HAK PLASTIK STOK TAKIP" dir=in action=allow protocol=TCP localport=8080,8443 profile=any >nul
if errorlevel 1 (echo   [UYARI] Güvenlik duvarı izni eklenemedi.) else (echo   Güvenlik duvarı izni eklendi: 8080 ve 8443 portları.)
echo.

choice /c EH /n /m "  Bilgisayar açılınca uygulama arka planda otomatik başlasın mı? [E=Evet / H=Hayır] "
if errorlevel 2 goto :done
rem Görev süre sınırı olmadan (schtasks varsayılanı 3 gün sonra durdurur), pilde de çalışacak şekilde kurulur.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$a = New-ScheduledTaskAction -Execute '%APPDIR%\scripts\servis.cmd'; $t = New-ScheduledTaskTrigger -AtStartup; $s = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable; $p = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest; Register-ScheduledTask -TaskName 'HAK PLASTIK STOK TAKIP' -Action $a -Trigger $t -Settings $s -Principal $p -Force | Out-Null"
if errorlevel 1 (
  echo   [UYARI] Otomatik başlatma ayarlanamadı.
) else (
  echo   Otomatik başlatma ayarlandı. Uygulama şimdi arka planda başlatılıyor...
  schtasks /run /tn "HAK PLASTIK STOK TAKIP" >nul
)
goto :done

:noadmin
echo   [BİLGİ] Bu dosya yönetici olarak çalıştırılmadığı için güvenlik duvarı izni
echo   ve otomatik başlatma atlandı. Bunları da yapmak için dosyaya sağ tıklayıp
echo   "Yönetici olarak çalıştır" seçin.
goto :done

:done
echo.
echo   KURULUM TAMAM.
echo   Uygulamayı açmak için scripts klasöründeki "baslat.bat" dosyasını çalıştırın.
echo   İlk açılışta yönetici hesabınızı oluşturacaksınız.
echo.
pause
exit /b 0

:nonode
echo   [HATA] Node.js bulunamadı.
echo   https://nodejs.org adresinden LTS sürümünü indirip kurun,
echo   ardından bu dosyayı tekrar çalıştırın.
echo.
pause
exit /b 1

:oldnode
echo   [HATA] Node.js sürümünüz eski. En az 22.13 gerekli.
echo   https://nodejs.org adresinden LTS sürümünü kurun.
echo.
pause
exit /b 1

:npmfail
echo.
echo   [HATA] Paketler yüklenemedi. İnternet bağlantısını kontrol edip tekrar deneyin.
echo.
pause
exit /b 1
