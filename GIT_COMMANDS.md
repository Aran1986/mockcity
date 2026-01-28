# Mock City - دستورات کامل Setup و Deploy

## 1️⃣ استخراج و انتقال فایل‌ها

```bash
# رفتن به پوشه Downloads
cd ~/Downloads

# استخراج فایل
tar -xzf mock-city-complete.tar.gz

# ایجاد پوشه پروژه
mkdir -p /d/Projects/mockcity
cd /d/Projects/mockcity

# انتقال فایل‌ها
mv ~/Downloads/client .
mv ~/Downloads/server .
mv ~/Downloads/smart-contracts .
mv ~/Downloads/.env.example .
mv ~/Downloads/README.md .
mv ~/Downloads/PROJECT_STRUCTURE.md .
```

## 2️⃣ نصب Dependencies

```bash
# نصب Client Dependencies
cd /d/Projects/mockcity/client
npm install

# نصب Server Dependencies
cd ../server
npm install

# نصب Smart Contract Dependencies (اختیاری)
cd ../smart-contracts
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

## 3️⃣ تنظیم Database

```bash
# نصب PostgreSQL (اگر نصب نیست)
# از https://www.postgresql.org/download/windows/ دانلود کنید

# ایجاد Database
psql -U postgres
# داخل PostgreSQL:
CREATE DATABASE mockcity;
\q

# نصب Redis (اختیاری برای caching)
# از https://github.com/microsoftarchive/redis/releases دانلود کنید
```

## 4️⃣ تنظیم Environment Variables

```bash
cd /d/Projects/mockcity

# کپی کردن .env
cp .env.example server/.env

# ویرایش server/.env با VSCode یا Notepad
code server/.env
# یا
notepad server/.env
```

**محتوای server/.env:**
```env
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/mockcity

REDIS_URL=redis://localhost:6379

ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
POLYGON_RPC_URL=https://polygon-rpc.com

JWT_SECRET=your_super_secret_key_here_change_this
JWT_EXPIRES_IN=7d

WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

## 5️⃣ اجرای Development Mode

```bash
# Terminal 1 - اجرای Server
cd /d/Projects/mockcity/server
npm run dev

# Terminal 2 - اجرای Client (ترمینال جدید باز کنید)
cd /d/Projects/mockcity/client
npm run dev
```

**مرورگر:** http://localhost:5173

## 6️⃣ Build برای Production

```bash
# Build Client
cd /d/Projects/mockcity/client
npm run build
# خروجی در: client/dist

# Build Server
cd ../server
npm run build
# خروجی در: server/dist
```

## 7️⃣ Git - اولین بار (Initialize Repository)

```bash
cd /d/Projects/mockcity

# Initialize Git
git init

# ایجاد .gitignore
cat > .gitignore << 'EOF'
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

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Misc
.cache/
coverage/
EOF

# Add همه فایل‌ها
git add .

# اولین Commit
git commit -m "Initial commit: Mock City - Complete 3D Metaverse"

# تنظیم Branch به main
git branch -M main

# اضافه کردن Remote
git remote add origin https://github.com/Aran1986/mockcity.git

# Push به GitHub
git push -u origin main
```

## 8️⃣ Git - تغییرات بعدی (هر بار که کد تغییر کرد)

```bash
cd /d/Projects/mockcity

# مشاهده تغییرات
git status

# Add همه تغییرات
git add .

# یا Add فایل خاص
git add client/src/App.tsx

# Commit با پیام مناسب
git commit -m "feat: add new district - Crystal Spires"

# Push به GitHub
git push origin main
```

## 9️⃣ دستورات مفید Git

```bash
# مشاهده وضعیت
git status

# مشاهده تاریخچه
git log --oneline

# برگشت به commit قبلی (بدون حذف تغییرات)
git reset --soft HEAD~1

# حذف تغییرات و برگشت
git reset --hard HEAD~1

# ایجاد Branch جدید
git checkout -b feature/new-district

# Switch به Branch دیگر
git checkout main

# Merge کردن Branch
git merge feature/new-district

# Pull کردن تغییرات جدید
git pull origin main

# Clone کردن در کامپیوتر دیگر
git clone https://github.com/Aran1986/mockcity.git
cd mockcity
npm install # در client و server
```

## 🔟 دستورات مفید npm

```bash
# نصب مجدد همه dependencies
cd client && npm install && cd ../server && npm install

# پاک کردن node_modules و نصب مجدد
rm -rf node_modules package-lock.json
npm install

# اجرای تست
npm test

# Check کردن بسته‌های قدیمی
npm outdated

# آپدیت بسته‌ها
npm update

# نصب بسته جدید
npm install package-name

# حذف بسته
npm uninstall package-name
```

## 1️⃣1️⃣ اجرای Production Server

```bash
# Build همه چیز
cd /d/Projects/mockcity/client
npm run build

cd ../server
npm run build

# اجرای Production Server
cd /d/Projects/mockcity/server
npm start

# یا با PM2 (برای production واقعی)
npm install -g pm2
pm2 start dist/index.js --name "mockcity-server"
pm2 save
pm2 startup
```

## 1️⃣2️⃣ Deploy به Vercel (Client) + Railway (Server)

### Deploy Client به Vercel:
```bash
# نصب Vercel CLI
npm install -g vercel

# Deploy
cd /d/Projects/mockcity/client
vercel

# Production deploy
vercel --prod
```

### Deploy Server به Railway:
```bash
# نصب Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
cd /d/Projects/mockcity/server
railway init

# Deploy
railway up
```

## 1️⃣3️⃣ Troubleshooting

```bash
# اگر پورت اشغال است
netstat -ano | findstr :3001
taskkill /PID PROCESS_ID /F

# پاک کردن Cache
npm cache clean --force

# Fix کردن مشکلات node_modules
rm -rf node_modules package-lock.json
npm install

# مشاهده لاگ‌های دقیق
npm run dev --verbose
```

## 1️⃣4️⃣ خلاصه دستورات روزانه

```bash
# هر روز که کار می‌کنی:

# 1. Pull تغییرات جدید
git pull origin main

# 2. نصب dependencies جدید (اگر package.json تغییر کرده)
npm install

# 3. اجرای پروژه
# Terminal 1:
cd server && npm run dev
# Terminal 2:
cd client && npm run dev

# 4. بعد از کار، Push کردن
git add .
git commit -m "توضیح تغییرات"
git push origin main
```

---

## ✅ Checklist نصب اولیه

- [ ] Node.js نصب شده (v18+)
- [ ] PostgreSQL نصب شده
- [ ] Git نصب شده
- [ ] فایل‌ها استخراج شدند
- [ ] npm install در client اجرا شد
- [ ] npm install در server اجرا شد
- [ ] Database ایجاد شد
- [ ] .env تنظیم شد
- [ ] Server اجرا شد (port 3001)
- [ ] Client اجرا شد (port 5173)
- [ ] مرورگر باز شد و صفحه لود شد
- [ ] Git init و push اولیه انجام شد

---

**موفق باشی! 🚀**

# Location: GIT_COMMANDS.md
