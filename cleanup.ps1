# Cleanup script for failed npm installation
# Run this before reinstalling dependencies

Write-Host "Cleaning up failed installation..." -ForegroundColor Yellow

# Remove node_modules if it exists
if (Test-Path "node_modules") {
    Write-Host "Removing node_modules folder..." -ForegroundColor Cyan
    Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
    Write-Host "✓ Removed node_modules" -ForegroundColor Green
} else {
    Write-Host "✓ No node_modules folder found" -ForegroundColor Green
}

# Remove package-lock.json if it exists
if (Test-Path "package-lock.json") {
    Write-Host "Removing package-lock.json..." -ForegroundColor Cyan
    Remove-Item package-lock.json -ErrorAction SilentlyContinue
    Write-Host "✓ Removed package-lock.json" -ForegroundColor Green
} else {
    Write-Host "✓ No package-lock.json found" -ForegroundColor Green
}

Write-Host "`nCleanup complete! You can now run: npm install" -ForegroundColor Green
