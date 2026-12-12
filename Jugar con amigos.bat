@echo off
chcp 65001 >nul
title Viledepths - enlace para amigos
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Falta Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este archivo.
  echo.
  pause
  exit /b
)
if exist cloudflared.exe goto listo
echo.
echo  Descargando el programa del enlace desde la pagina oficial de Cloudflare en GitHub.
echo  Solo hace falta la primera vez, son unos 50 MB.
echo.
curl -f -L -o cloudflared.tmp https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe
if errorlevel 1 (
  echo.
  echo  No se ha podido descargar. Comprueba tu conexion y prueba otra vez.
  pause
  exit /b
)
move /y cloudflared.tmp cloudflared.exe >nul
:listo
start "Viledepths - juego" cmd /k node server.js
timeout /t 2 >nul
start "" "http://localhost:8666"
echo.
echo  TU juegas en la pagina que se acaba de abrir.
echo  A tu amigo mandale la direccion https que termina en trycloudflare.com
echo  y que saldra aqui debajo, dentro de un recuadro.
echo.
echo  Para copiarla: seleccionala y haz clic derecho. No pulses Ctrl+C.
echo  No cierres esta ventana mientras jugais.
echo.
cloudflared.exe tunnel --url http://localhost:8666
pause
