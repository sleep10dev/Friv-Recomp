@echo off
title Friv Classic Reborn
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale em https://nodejs.org e tente de novo.
  pause
  exit /b 1
)
echo Iniciando Friv Classic Reborn em http://friv.com.localhost:4180 ...
start "" "http://friv.com.localhost:4180/"
node tools\serve.mjs
