# DPORT Scraper - Development Startup Script
Write-Host "╔═══════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     DPORT Scraper - Starting Services        ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found!" -ForegroundColor Yellow
    Write-Host "Please create a .env file with your credentials:" -ForegroundColor Yellow
    Write-Host "DPORT_USERNAME=your_username" -ForegroundColor Yellow
    Write-Host "DPORT_PASSWORD=your_password" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "🚀 Starting Backend Server..." -ForegroundColor Green
Write-Host "   URL: http://localhost:3001" -ForegroundColor Gray
Write-Host ""

# Start backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run server"

Start-Sleep -Seconds 2

Write-Host "🎨 Starting Frontend Server..." -ForegroundColor Green
Write-Host "   URL: http://localhost:5173" -ForegroundColor Gray
Write-Host ""

# Start frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run frontend"

Write-Host ""
Write-Host "✅ Both servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Instructions:" -ForegroundColor Cyan
Write-Host "   1. Wait for both servers to finish loading" -ForegroundColor Gray
Write-Host "   2. Open your browser to http://localhost:5173" -ForegroundColor Gray
Write-Host "   3. Enter a DOCUMENTO code and click 'Buscar'" -ForegroundColor Gray
Write-Host ""
Write-Host "🛑 To stop: Close both PowerShell windows" -ForegroundColor Yellow
Write-Host ""

