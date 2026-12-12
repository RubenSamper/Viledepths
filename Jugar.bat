@echo off
chcp 65001 >nul
title Viledepths
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Abriendo el juego para un jugador.
  echo  Para jugar con otros desde aqui, instala Node.js: https://nodejs.org
  echo.
  start "" "%~dp0site\index.html"
  timeout /t 8 >nul
  exit /b
)
start "" "http://localhost:8666"
node server.js
pause
