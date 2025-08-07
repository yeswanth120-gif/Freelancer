@echo off
echo Installing SB Works Dependencies...
echo.

echo Installing Client Dependencies...
cd client
call npm install
cd ..

echo.
echo Installing Server Dependencies...
cd server
call npm install
cd ..

echo.
echo Dependencies installed successfully!
echo.
echo To start the application:
echo 1. Start MongoDB service
echo 2. Run 'npm run dev' in the server folder
echo 3. Run 'npm start' in the client folder
echo.
echo The application will be available at:
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause
