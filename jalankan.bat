@echo off
cd /d "%~dp0"
echo Menutup server Band Radar lama...
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":8790 " ^| findstr LISTENING') do taskkill /F /PID %%p >nul 2>&1
where node >nul 2>&1 || (echo Node.js belum terpasang. & pause & exit /b)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8790/?v=10"
node server_lokal.mjs
pause
