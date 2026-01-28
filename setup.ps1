# Mock City - Complete PowerShell Setup Script
# Run this in PowerShell as Administrator

# تنظیم مسیر پروژه
$ProjectPath = "E:\projects\mock-city-complete"

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Mock City - Automatic Setup Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# 1. بررسی و نصب Node.js
Write-Host "Step 1: Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install from https://nodejs.org" -ForegroundColor Red
    exit
}

# 2. بررسی npm
Write-Host "Step 2: Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✓ npm is installed: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found" -ForegroundColor Red
    exit
}

# 3. رفتن به مسیر پروژه
Write-Host "Step 3: Navigating to project..." -ForegroundColor Yellow
if (Test-Path $ProjectPath) {
    Set-Location $ProjectPath
    Write-Host "✓ Project path: $ProjectPath" -ForegroundColor Green
} else {
    Write-Host "✗ Project path not found: $ProjectPath" -ForegroundColor Red
    Write-Host "Creating directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $ProjectPath -Force
    Set-Location $ProjectPath
}

# 4. بررسی ساختار پروژه
Write-Host "Step 4: Checking project structure..." -ForegroundColor Yellow
if (-not (Test-Path "client")) {
    Write-Host "✗ 'client' folder not found!" -ForegroundColor Red
    Write-Host "Please extract mock-city-complete.tar.gz here first" -ForegroundColor Red
    exit
}
if (-not (Test-Path "server")) {
    Write-Host "✗ 'server' folder not found!" -ForegroundColor Red
    exit
}
Write-Host "✓ Project structure is valid" -ForegroundColor Green

# 5. نصب Client Dependencies
Write-Host ""
Write-Host "Step 5: Installing Client dependencies..." -ForegroundColor Yellow
Set-Location "$ProjectPath\client"
Write-Host "Running: npm install in client folder..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Client dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Client installation failed" -ForegroundColor Red
    exit
}

# 6. نصب Server Dependencies
Write-Host ""
Write-Host "Step 6: Installing Server dependencies..." -ForegroundColor Yellow
Set-Location "$ProjectPath\server"
Write-Host "Running: npm install in server folder..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Server dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Server installation failed" -ForegroundColor Red
    exit
}

# 7. ایجاد .env file
Write-Host ""
Write-Host "Step 7: Creating .env file..." -ForegroundColor Yellow
Set-Location $ProjectPath
if (-not (Test-Path "server\.env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" "server\.env"
        Write-Host "✓ .env file created from .env.example" -ForegroundColor Green
        Write-Host "⚠ Please edit server\.env and update DATABASE_URL" -ForegroundColor Yellow
    } else {
        Write-Host "✗ .env.example not found" -ForegroundColor Red
    }
} else {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
}

# 8. ایجاد .gitignore
Write-Host ""
Write-Host "Step 8: Creating .gitignore..." -ForegroundColor Yellow
$gitignoreContent = @"
# Dependencies
node_modules/
.pnp
.pnp.js

# Build outputs
dist/
build/
*.tsbuildinfo

# Environment
.env
.env.local
.env.production

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# OS
.DS_Store
Thumbs.db
desktop.ini

# IDE
.vscode/
.idea/
*.swp
*.swo

# Misc
.cache/
coverage/
.next/
out/

# Database
*.db
*.sqlite
"@

Set-Content -Path ".gitignore" -Value $gitignoreContent
Write-Host "✓ .gitignore created" -ForegroundColor Green

# 9. Git Initialize
Write-Host ""
Write-Host "Step 9: Initializing Git..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    git init
    Write-Host "✓ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Git already initialized" -ForegroundColor Green
}

# 10. Git Add
Write-Host ""
Write-Host "Step 10: Adding files to Git..." -ForegroundColor Yellow
git add .
Write-Host "✓ Files added to staging" -ForegroundColor Green

# 11. Git Commit
Write-Host ""
Write-Host "Step 11: Creating initial commit..." -ForegroundColor Yellow
git commit -m "Initial commit: Mock City - Complete 3D Metaverse"
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Initial commit created" -ForegroundColor Green
} else {
    Write-Host "⚠ Commit may have failed or already exists" -ForegroundColor Yellow
}

# 12. Git Branch
Write-Host ""
Write-Host "Step 12: Setting main branch..." -ForegroundColor Yellow
git branch -M main
Write-Host "✓ Branch set to main" -ForegroundColor Green

# 13. Git Remote
Write-Host ""
Write-Host "Step 13: Adding remote repository..." -ForegroundColor Yellow
try {
    git remote add origin https://github.com/Aran1986/mockcity.git
    Write-Host "✓ Remote repository added" -ForegroundColor Green
} catch {
    Write-Host "⚠ Remote may already exist" -ForegroundColor Yellow
}

# 14. Git Push
Write-Host ""
Write-Host "Step 14: Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "Running: git push -u origin main" -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Code pushed to GitHub successfully" -ForegroundColor Green
} else {
    Write-Host "⚠ Push may have failed. Check GitHub credentials" -ForegroundColor Yellow
}

# 15. نمایش خلاصه
Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Edit server\.env and configure DATABASE_URL" -ForegroundColor White
Write-Host "2. Create PostgreSQL database: createdb mockcity" -ForegroundColor White
Write-Host "3. Run server: cd server && npm run dev" -ForegroundColor White
Write-Host "4. Run client: cd client && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Project Location: $ProjectPath" -ForegroundColor Cyan
Write-Host "GitHub: https://github.com/Aran1986/mockcity.git" -ForegroundColor Cyan
Write-Host ""

# Location: setup.ps1
