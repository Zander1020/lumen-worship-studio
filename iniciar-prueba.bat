@echo off
setlocal
cd /d "%~dp0"

title Lumen Studio - Prueba Local

rem Asegurar que Electron no arranque en modo Node puro
set "ELECTRON_RUN_AS_NODE="

if not exist "node_modules\" (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 goto :error
)

if /I "%~1"=="build" (
  echo Compilando Lumen Studio...
  call npm run build
  if errorlevel 1 goto :error
) else if not exist "out\main\index.js" (
  echo Compilando Lumen Studio por primera vez...
  call npm run build
  if errorlevel 1 goto :error
)

echo Iniciando Lumen Studio...
call npm run start
if errorlevel 1 goto :error
goto :eof

:error
echo.
echo Ocurrio un error al iniciar Lumen Studio.
pause
exit /b 1
