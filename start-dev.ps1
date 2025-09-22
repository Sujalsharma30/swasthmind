# SwasthMind4 Development Startup Script

Write-Host "🚀 Starting SwasthMind4 Development Environment..." -ForegroundColor Green

# Check if required ports are available
$serverPort = 5000
$clientPort = 5173

Write-Host "📍 Checking if ports are available..." -ForegroundColor Yellow

# Check server port
$serverProcess = Get-NetTCPConnection -LocalPort $serverPort -ErrorAction SilentlyContinue
if ($serverProcess) {
    Write-Host "⚠️  Port $serverPort is already in use. Stopping existing process..." -ForegroundColor Red
    Stop-Process -Id $serverProcess.OwningProcess -Force
    Start-Sleep -Seconds 2
}

# Start server in background
Write-Host "🔧 Starting Backend Server (Port $serverPort)..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-Command", "cd '$PWD\server'; node index.js" -WindowStyle Normal

# Wait for server to start
Start-Sleep -Seconds 3

# Check if server is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:$serverPort" -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Backend Server is running on http://localhost:$serverPort" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Failed to start backend server: $_" -ForegroundColor Red
    exit 1
}

# Start frontend
Write-Host "🎨 Starting Frontend (Port $clientPort)..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-Command", "cd '$PWD'; npm run dev" -WindowStyle Normal

Write-Host "" 
Write-Host "🎉 Development environment is starting up!" -ForegroundColor Green
Write-Host "📱 Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔧 Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to stop all services..." -ForegroundColor Yellow

# Wait for user input to stop services
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Cleanup
Write-Host "🛑 Stopping services..." -ForegroundColor Red
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
Write-Host "✅ All services stopped." -ForegroundColor Green
