# Mock City - One-Line Complete Setup
# فقط این یک خط رو کپی کن و توی PowerShell بزن:

cd E:\projects\mock-city-complete; cd client; npm install; cd ..\server; npm install; cd ..; Copy-Item .env.example server\.env -ErrorAction SilentlyContinue; git init; git add .; git commit -m "Initial commit: Mock City"; git branch -M main; git remote add origin https://github.com/Aran1986/mockcity.git; git push -u origin main; Write-Host "Setup Complete! Now run: cd server; npm run dev (Terminal 1) and cd client; npm run dev (Terminal 2)" -ForegroundColor Green

# Location: oneline.ps1
