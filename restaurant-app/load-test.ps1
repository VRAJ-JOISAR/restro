Write-Host "Generating load on restaurant backend..." -ForegroundColor Yellow
$url = "http://localhost:5000/api/health"
$count = 0

while ($true) {
    try {
        Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 2 | Out-Null
        $count++
        Write-Host "Request #$count - $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Gray
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    Start-Sleep -Milliseconds (Get-Random -Minimum 100 -Maximum 500)
}
