@echo off
chcp 65001 >nul
setlocal EnableExtensions
title HAK PLASTİK STOK TAKİP - Şifre sıfırlama
cd /d "%~dp0.."
echo.
echo   Şifresi unutulan kullanıcının şifresini sıfırlar. Yalnızca sunucu bilgisayarda çalışır.
echo.
node --disable-warning=ExperimentalWarning server\sifre-sifirla.js
echo.
set /p KULLANICI="  Kullanıcı adı: "
set /p SIFRE="  Yeni şifre (en az 6 karakter): "
node --disable-warning=ExperimentalWarning server\sifre-sifirla.js "%KULLANICI%" "%SIFRE%"
echo.
pause
