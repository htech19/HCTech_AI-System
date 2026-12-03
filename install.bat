@echo off
title HC Tech AI System v2.1 - Instalar Dependências
echo ========================================
echo   HC Tech AI System v2.1 - Instalar Dependências
echo ========================================
echo.

REM Instalar backend
echo Instalando dependências do backend...
cd backend
pip install -r requirements.txt --break-system-packages
cd ..

echo.
echo Instalando dependências do frontend...
cd frontend
call npm install
cd ..

echo.
echo ========================================
echo   INSTALAÇÃO CONCLUÍDA!
echo ========================================
echo.
echo Pressione qualquer tecla para fechar...
pause >nul
