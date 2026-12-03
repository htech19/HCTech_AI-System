@echo off
title HC Tech AI System v2.1 - Atualizar do GitHub
echo ========================================
echo   HC Tech AI System v2.1 - Atualizar
echo ========================================
echo.
echo Baixando atualizações...
git pull origin main

echo.
echo Instalando novas dependências se houver...
call install.bat

echo.
echo ========================================
echo   ATUALIZAÇÃO CONCLUÍDA!
echo ========================================
echo.
pause
