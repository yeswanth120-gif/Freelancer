@echo off
echo Starting SB Works Development Environment...
echo.

echo Starting MongoDB...
start "MongoDB" cmd /k "mongod"

echo.
echo Waiting for MongoDB to start...
timeout /t 3 /nobreak > nul

echo Starting Backend Server...
start "SB Works Server" cmd /k "cd server && npm run dev"

echo.
echo Waiting for server to start...
timeout /t 5 /nobreak > nul

echo Starting Frontend Client...
start "SB Works Client" cmd /k "cd client && npm start"

echo.
echo SB Works is starting up!
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
echo Press any key to close this window...
pause > nul
