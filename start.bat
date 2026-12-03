@echo off
title HC Tech AI System v2.1 - Iniciando...
echo ========================================
echo   HC Tech AI System v2.1
echo ========================================
echo.

REM Tentar encontrar Python em diferentes locais
set PYTHON_CMD=

echo Verificando Python...

REM Testar caminhos comuns
if exist "C:\Python312\python.exe" set PYTHON_CMD=C:\Python312\python.exe
if exist "C:\Python311\python.exe" set PYTHON_CMD=C:\Python311\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" set PYTHON_CMD=%LOCALAPPDATA%\Programs\Python\Python311\python.exe
if exist "%PROGRAMFILES%\Python312\python.exe" set PYTHON_CMD=%PROGRAMFILES%\Python312\python.exe
if exist "%PROGRAMFILES%\Python311\python.exe" set PYTHON_CMD=%PROGRAMFILES%\Python311\python.exe
if exist "%PROGRAMFILES(X86)%\Python312\python.exe" set PYTHON_CMD="%PROGRAMFILES(X86)%\Python312\python.exe"
if exist "%PROGRAMFILES(X86)%\Python311\python.exe" set PYTHON_CMD="%PROGRAMFILES(X86)%\Python311\python.exe"

if "%PYTHON_CMD%"=="" (
    echo [ERRO] Python não encontrado em nenhum local comum!
    echo.
    echo Tente:
    echo   1. Instalar Python: https://www.python.org/downloads/
    echo   2. Ou editar start.bat e definir manualmente o caminho
    pause
    exit /b 1
)

echo [OK] Python encontrado: %PYTHON_CMD%
"%PYTHON_CMD%" --version
echo.

echo Iniciando Backend (FastAPI)...
start "HC Tech Backend" cmd /k "cd /d %~dp0backend && %PYTHON_CMD% -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo Aguardando 3 segundos antes do Frontend...
timeout /t 3 /nobreak >nul

echo.
echo Iniciando Frontend (Next.js)...
start "HC Tech Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo   SISTEMA INICIADO!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo.
echo Pressione qualquer tecla para fechar esta janela...
pause >nul
