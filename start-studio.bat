@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 serve.py
) else (
  python serve.py
)
if %errorlevel% neq 0 (
  echo.
  echo Python 3 was not found on PATH. Opening index.html directly instead...
  start "" index.html
  pause
)
