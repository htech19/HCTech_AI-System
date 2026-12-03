@echo off
title HC Tech AI System v2.1 - Reiniciar
echo ========================================
echo   HC Tech AI System v2.1 - Reiniciar
echo ========================================
echo.

echo Parando processos antigos...
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM next.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo [OK] Processos parados.
echo.

REM Tentar encontrar Python em diferentes locais
set PYTHON_CMD=
if exist "C:\Python312\python.exe" set PYTHON_CMD=C:\Python312\python.exe
if exist "C:\Python311\python.exe" set PYTHON_CMD=C:\Python311\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" set PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python311\python.exe
if exist "%PROGRAMFILES%\Python312\python.exe" set PYTHON_CMD=%PROGRAMFILES%\Python312\python.exe
if exist "%PROGRAMFILES%\Python311\python.exe" set PYTHON_CMD=%PROGRAMFILES%\Python311\python.exe

if "%PYTHON_CMD%"=="" (
    echo [ERRO] Python não encontrado!
    pause
    exit /b 1
)

echo [OK] Python: %PYTHON_CMD%
echo.

echo Iniciando Backend (FastAPI)...
start "HC Tech Backend" cmd /k "cd /d %~dp0backend && %PYTHON_CMD% -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo Aguardando 4 segundos...
timeout /t 4 /nobreak >nul

echo.
echo Iniciando Frontend (Next.js)...
start "HC Tech Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo   SISTEMA REINICIADO COM SUCESSO!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo.
echo Pressione qualquer tecla para fechar esta janela...
pause >nul
