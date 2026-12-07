@echo off
setlocal
title Moonshine Voice - live transcript
cd /d "%~dp0"

echo.
echo   Moonshine Voice - live browser transcription
echo   -------------------------------------------
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo   Node.js was not found on your PATH.
  echo   Install the LTS build from https://nodejs.org and run this file again.
  echo.
  pause
  exit /b 1
)

if not exist "vendor\moonshine\index.js" (
  echo   The vendored runtime is missing: vendor\moonshine\
  echo   Re-copy it with:  npm install ^&^& xcopy /E /I node_modules\@moonshine-ai\moonshine-wasm\dist vendor\moonshine
  echo.
  pause
  exit /b 1
)

rem Optional first argument sets the port:  run.bat 8080
if not "%~1"=="" set "PORT=%~1"

echo   Starting server. The browser opens by itself; close this window to stop.
echo.

node server.mjs --open

echo.
echo   Server stopped.
pause
