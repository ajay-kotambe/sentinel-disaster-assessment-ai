@echo off
echo.
echo  SENTINEL - AI Damage Scan - Windows Setup
echo  ==========================================
echo.

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js found

:: Check Python
where python >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found. Install from https://python.org
    pause
    exit /b 1
)
echo [OK] Python found

:: Copy env
if not exist .env.local (
    copy .env.example .env.local
    echo [OK] Created .env.local
) else (
    echo [OK] .env.local already exists
)

:: Create uploads dir
if not exist uploads mkdir uploads

:: Install Node packages
echo.
echo Installing Node.js packages...
call npm install
if %errorlevel% neq 0 ( echo [ERROR] npm install failed & pause & exit /b 1 )
echo [OK] Node packages installed

:: Set up Python venv
echo.
echo Setting up Python ML service...
cd ml-service
if not exist venv (
    python -m venv venv
    echo [OK] Python venv created
)

call venv\Scripts\activate.bat
pip install --upgrade pip -q
pip install -r requirements.txt -q
if %errorlevel% neq 0 ( echo [ERROR] pip install failed & pause & exit /b 1 )
echo [OK] Python packages installed
call venv\Scripts\deactivate.bat
cd ..

echo.
echo ================================================
echo   Setup complete!
echo ================================================
echo.
echo   Terminal 1 - ML Service:
echo   cd ml-service ^& venv\Scripts\activate ^& python run.py
echo.
echo   Terminal 2 - Next.js App:
echo   npm run dev
echo.
echo   Open: http://localhost:3000
echo.
pause
