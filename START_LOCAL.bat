@echo off
REM Windows quick local launch. Requires Python 3 (python or py command).
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "AESOP AND ME local server" py -3 -m http.server 8000 --bind 127.0.0.1
) else (
  where python >nul 2>nul
  if errorlevel 1 (
    echo Python 3 is not installed. Please use VS Code Live Server or install Python 3.
    pause
    exit /b 1
  )
  start "AESOP AND ME local server" python -m http.server 8000 --bind 127.0.0.1
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8000
