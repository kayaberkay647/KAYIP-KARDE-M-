@echo off
rem Görev Zamanlayıcı tarafından arka planda çalıştırılır. Uygulama kapanırsa 10 saniye sonra yeniden başlatır.
cd /d "%~dp0.."
if not exist veri mkdir veri
:dongu
echo [%date% %time%] Uygulama başlatılıyor >> veri\sunucu.log
node server\index.js >> veri\sunucu.log 2>&1
timeout /t 10 /nobreak >nul
goto dongu
