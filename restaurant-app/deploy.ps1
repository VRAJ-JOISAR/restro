Write-Host "🚀 Restaurant Ordering System - Docker Deployment" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Green
Write-Host ""

# Check Docker
try {
    docker --version
    Write-Host "[✓] Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "[✗] ERROR: Docker not found" -ForegroundColor Red
    Write-Host "    Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Check Docker Compose
try {
    docker-compose --version
    Write-Host "[✓] Docker Compose is installed" -ForegroundColor Green
} catch {
    Write-Host "[!] Docker Compose not found, trying 'docker compose'..." -ForegroundColor Yellow
    try {
        docker compose version
        Write-Host "[✓] Docker Compose is installed" -ForegroundColor Green
    } catch {
        Write-Host "[✗] ERROR: Docker Compose not found" -ForegroundColor Red
        exit 1
    }
}

# Check if .env exists
if (Test-Path .env) {
    Write-Host "[✓] .env file found" -ForegroundColor Green
} else {
    Write-Host "[✗] ERROR: .env file not found" -ForegroundColor Red
    Write-Host "    Creating default .env file..." -ForegroundColor Yellow
    @"
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=Admin@123
MONGO_DATABASE=restaurant_db
MONGO_PORT=27017
BACKEND_PORT=5000
JWT_SECRET=restaurant_jwt_secret_2024
FRONTEND_PORT=3000
NODE_ENV=production
"@ | Out-File -FilePath .env -Encoding UTF8
}

# Clean up
Write-Host "Cleaning up existing containers..." -ForegroundColor Gray
docker-compose down

# Build and start
Write-Host "Building and starting services..." -ForegroundColor Gray
docker-compose up --build -d

# Wait
Write-Host "Waiting for services to start (15 seconds)..." -ForegroundColor Gray
Start-Sleep -Seconds 15

# Show status
Write-Host ""
Write-Host "Service Status:" -ForegroundColor Cyan
docker-compose ps

# Show URLs
Write-Host ""
Write-Host "✅ Application Ready!" -ForegroundColor Green
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🔧 Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "🗄️  MongoDB: localhost:27017" -ForegroundColor Cyan

Write-Host ""
Write-Host "🔍 Useful Commands:" -ForegroundColor Yellow
Write-Host "  docker-compose logs -f           # View logs" -ForegroundColor Gray
Write-Host "  docker-compose down              # Stop services" -ForegroundColor Gray
Write-Host "  docker-compose restart           # Restart services" -ForegroundColor Gray
Write-Host "  docker-compose logs backend      # View backend logs" -ForegroundColor Gray

Write-Host ""
Write-Host "📝 Testing:" -ForegroundColor Yellow
Write-Host "  curl http://localhost:5000/api/health" -ForegroundColor Gray
Write-Host "  Start-Process http://localhost:3000" -ForegroundColor Gray
