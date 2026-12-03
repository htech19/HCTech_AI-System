@echo off
title HC Tech AI System v2.1 - Parando...
echo ========================================
echo   HC Tech AI System v2.1 - Parando
echo ========================================
echo.

echo Parando processos...
echo.

taskkill /F /IM python.exe 2>nul
taskkill /F /IM node.exe 2>nul

echo [OK] Processos encerrados!
echo.
echo Backend:停止
echo Frontend:停止
echo.
pause
