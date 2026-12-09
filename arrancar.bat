@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias...
  call npm install
)
if not exist .env.local echo AVISO: falta .env.local con las claves de Supabase.
start "" http://localhost:8512
call npm run dev
