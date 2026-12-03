@echo off
title HC Tech AI System v2.1 - Status
echo ========================================
echo   HC Tech AI System v2.1 - Status
echo ========================================
echo.
echo Processos ativos:

echo [Python/Backend]
tasklist | findstr /I "python.exe" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo   ^> Executando
    tasklist /FI "IMAGENAME eq python.exe" | findstr python.exe
) else (
    echo   ^> Parado
)

echo.
echo [Node/Frontend]
tasklist | findstr /I "node.exe" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo   ^> Executando
    tasklist /FI "IMAGENAME eq node.exe" | findstr node.exe
) else (
    echo   ^> Parado
)

echo.
echo Portas:
echo   [8000] Backend (FastAPI)
echo   [3000] Frontend (Next.js)
echo.
pause
