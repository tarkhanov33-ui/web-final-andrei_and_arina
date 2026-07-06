@echo off
REM ============================================================================
REM  GeoQuest LifeSaver - one-shot Windows launcher.
REM  Double-click this file, or run it from a terminal in this folder.
REM  Requires: Docker Desktop running, and Node.js installed.
REM ============================================================================
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo.
echo ===== GeoQuest LifeSaver launcher =====
echo.

REM --- 0. Is Docker available? -------------------------------------------------
docker version >nul 2>&1
if errorlevel 1 (
  echo [X] Docker is not available. Start Docker Desktop and try again.
  echo     ^(Or install the databases natively - see README.md^)
  pause
  exit /b 1
)

REM --- 1. Start databases ------------------------------------------------------
echo [1/6] Starting PostgreSQL + MongoDB containers...
docker compose up -d
if errorlevel 1 (
  echo [X] docker compose failed. Is Docker Desktop running?
  pause
  exit /b 1
)

REM --- 2. Wait for Postgres to accept connections ------------------------------
echo [2/6] Waiting for PostgreSQL to be ready...
:waitpg
docker exec geoquest-postgres pg_isready -U postgres >nul 2>&1
if errorlevel 1 (
  timeout /t 2 /nobreak >nul
  goto :waitpg
)
echo      PostgreSQL is ready.

REM --- 3. Backend env + deps ---------------------------------------------------
echo [3/6] Preparing backend...
cd backend
if not exist .env copy .env.example .env >nul
if not exist node_modules call npm install
if errorlevel 1 goto :fail

REM --- 4. Prisma generate + migrate -------------------------------------------
echo [4/6] Generating Prisma client and running migration...
call npm run prisma:generate
if errorlevel 1 goto :fail
call npm run prisma:migrate
if errorlevel 1 goto :fail

REM --- 5. Seed both databases --------------------------------------------------
echo [5/6] Seeding databases ^(admin micha/1234 + 40 devices^)...
call npm run seed
if errorlevel 1 goto :fail

REM --- 6. Launch both servers in their own windows -----------------------------
echo [6/6] Launching servers...
start "GeoQuest Backend" cmd /k "npm run dev"

cd ..\frontend
if not exist .env.local copy .env.local.example .env.local >nul
if not exist node_modules call npm install
start "GeoQuest Frontend" cmd /k "npm run dev"

echo.
echo ============================================================
echo  All set. Two new windows are starting the servers.
echo    Frontend : http://localhost:3000
echo    Backend  : http://localhost:4000/health
echo    Admin login: micha / 1234
echo ============================================================
echo.
pause
exit /b 0

:fail
echo.
echo [X] A step failed above. Read the last error, fix it, and re-run start.bat.
pause
exit /b 1
