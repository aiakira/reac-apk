@echo off
echo ========================================
echo  Fix Splash Screen Issue
echo ========================================
echo.

echo Step 1: Stopping any running Expo processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 >nul

echo.
echo Step 2: Removing node_modules...
if exist node_modules (
    rmdir /s /q node_modules
    echo   - node_modules removed
) else (
    echo   - node_modules not found
)

echo.
echo Step 3: Removing package-lock.json...
if exist package-lock.json (
    del package-lock.json
    echo   - package-lock.json removed
) else (
    echo   - package-lock.json not found
)

echo.
echo Step 4: Removing .expo cache...
if exist .expo (
    rmdir /s /q .expo
    echo   - .expo cache removed
) else (
    echo   - .expo cache not found
)

echo.
echo Step 5: Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo   ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo Step 6: Installing @expo/vector-icons...
call npm install @expo/vector-icons
if %errorlevel% neq 0 (
    echo   WARNING: Failed to install @expo/vector-icons
)

echo.
echo ========================================
echo  Fix Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Run: npm start
echo 2. Scan QR code in Expo Go
echo 3. App should load to dashboard
echo.
echo If still not working, check:
echo - TROUBLESHOOTING_SPLASH.md
echo - Console errors (shake phone, Debug Remote JS)
echo.
pause
