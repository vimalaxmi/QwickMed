# QwickMed Mobile App Build Script
# Usage: .\build.ps1 [-ApiUrl "https://your-server.com/api"]

param(
    [string]$ApiUrl = ""
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  QwickMed Mobile App Build Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Build the React frontend
Write-Host "[1/3] Building React frontend..." -ForegroundColor Yellow
Push-Location "..\qwickmed-frontend-react"

if ($ApiUrl) {
    Write-Host "  Using API URL: $ApiUrl" -ForegroundColor Green
    $env:REACT_APP_API_URL = $ApiUrl
}

npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: React build failed!" -ForegroundColor Red
    Pop-Location
    exit 1
}
Pop-Location
Write-Host "  React build complete!" -ForegroundColor Green
Write-Host ""

# Step 2: Copy build to www/
Write-Host "[2/3] Copying build files to www/..." -ForegroundColor Yellow
node scripts/copy-build.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to copy build files!" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Sync Capacitor
Write-Host "[3/3] Syncing Capacitor..." -ForegroundColor Yellow
npx cap sync
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Capacitor sync failed!" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Build complete!" -ForegroundColor Green
Write-Host "  Run 'npx cap open android' to open in Android Studio" -ForegroundColor Green
Write-Host "  Run 'npx cap open ios' to open in Xcode" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
