@echo off
rem Double-click this on Windows to start Webia from this folder (or USB stick).
cd /d "%~dp0"
if not exist "bin\webia-serve-windows-x64.exe" if exist "serve\main.go" (
  where go >nul 2>&1 && (
    echo First start: building the Webia program, this takes a minute...
    go build -trimpath -o "bin\webia-serve-windows-x64.exe" ./serve
  )
)
if not exist "bin\webia-serve-windows-x64.exe" (
  echo The Webia program for Windows is missing. Download the USB kit again.
  pause
  exit /b 1
)
"bin\webia-serve-windows-x64.exe" %*
if errorlevel 1 pause
