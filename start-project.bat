
@echo off
echo Starting Motobond Inventory System...

cd /d "%~dp0"

start "Motobond Backend" cmd /k "cd /d ""%~dp0backend"" && node server.js"

timeout /t 3 /nobreak >nul

start "Motobond Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"

timeout /t 5 /nobreak >nul

start http://localhost:5173/

echo Motobond Inventory System Started!
