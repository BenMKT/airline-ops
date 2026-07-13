# UG Ops — Database setup (run in PowerShell after Docker Desktop is running)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "Starting PostgreSQL container on port 5433..." -ForegroundColor Yellow
docker compose up -d

Write-Host "Waiting for database to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "Pushing Prisma schema..." -ForegroundColor Yellow
npx prisma db push

Write-Host "Seeding demo data..." -ForegroundColor Yellow
npm run db:seed

Write-Host ""
Write-Host "Done! Start the app with: npm run dev" -ForegroundColor Green
Write-Host "Login: manager@ugops.local / demo1234" -ForegroundColor Green
