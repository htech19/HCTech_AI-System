@echo off
title HC Tech AI System v2.1 - Status
echo ========================================
echo   HC Tech AI System v2.1 - Status
echo ========================================
echo.

echo [Processos]
tasklist /FI "IMAGENAME eq python.exe" 2>nul | findstr /i python >nul
if %errorlevel%==0 (echo   Python: RODANDO) else (echo   Python: PARADO)
tasklist /FI "IMAGENAME eq node.exe" 2>nul | findstr /i node >nul
if %errorlevel%==0 (echo   Node: RODANDO) else (echo   Node: PARADO)

echo.
echo [Portas]
netstat -ano | findstr ":8000 " | findstr "LISTENING" >nul
if %errorlevel%==0 (echo   Porta 8000 (Backend): OUVINDO) else (echo   Porta 8000 (Backend): Livre)
netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul
if %errorlevel%==0 (echo   Porta 3000 (Frontend): OUVINDO) else (echo   Porta 3000 (Frontend): Livre)

echo.
echo [API Health Check]
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel%==0 (echo   Backend responsivo: SIM) else (echo   Backend responsivo: NAO)
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel%==0 (echo   Frontend responsivo: SIM) else (echo   Frontend responsivo: NAO)

echo.
echo ========================================
echo Pressione qualquer tecla para fechar...
pause >nul
