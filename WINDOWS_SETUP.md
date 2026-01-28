# 🪟 Mock City - راهنمای نصب ویندوز

## ⚡ روش سریع (یک خط!)

**فقط این یک دستور رو کپی کن و توی PowerShell بزن:**

```powershell
cd E:\projects\mock-city-complete; cd client; npm install; cd ..\server; npm install; cd ..; Copy-Item .env.example server\.env -ErrorAction SilentlyContinue; git init; git add .; git commit -m "Initial commit: Mock City"; git branch -M main; git remote add origin https://github.com/Aran1986/mockcity.git; git push -u origin main
```

---

## 📝 روش قدم به قدم

### 1️⃣ باز کردن PowerShell
- Win + X بزن
- "Windows PowerShell" رو انتخاب کن
- **نه** "Windows PowerShell (Admin)" - معمولی کافیه

### 2️⃣ رفتن به مسیر پروژه
```powershell
cd E:\projects\mock-city-complete
```

### 3️⃣ نصب Client
```powershell
cd client
npm install
```

### 4️⃣ نصب Server
```powershell
cd ..\server
npm install
```

### 5️⃣ ایجاد فایل .env
```powershell
cd ..
Copy-Item .env.example server\.env
notepad server\.env
```
**در notepad باید DATABASE_URL رو ویرایش کنی:**
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/mockcity
```

### 6️⃣ Git Setup
```powershell
git init
git add .
git commit -m "Initial commit: Mock City - Complete 3D Metaverse"
git branch -M main
git remote add origin https://github.com/Aran1986/mockcity.git
git push -u origin main
```

### 7️⃣ اجرای پروژه

**Terminal 1 (PowerShell اول):**
```powershell
cd E:\projects\mock-city-complete\server
npm run dev
```

**Terminal 2 (PowerShell دوم - یک پنجره جدید باز کن):**
```powershell
cd E:\projects\mock-city-complete\client
npm run dev
```

### 8️⃣ باز کردن در مرورگر
```
http://localhost:5173
```

---

## 🔄 هر بار که کد تغییر کرد

```powershell
cd E:\projects\mock-city-complete
git add .
git commit -m "توضیح تغییرات"
git push origin main
```

---

## 🛠️ Troubleshooting

### اگر Git پیدا نشد:
```powershell
winget install Git.Git
```

### اگر Node پیدا نشد:
```powershell
winget install OpenJS.NodeJS
```

### اگر پورت اشغال بود:
```powershell
# پیدا کردن process که پورت 3001 رو گرفته
netstat -ano | findstr :3001

# Kill کردن process (PID رو از خروجی بالا بگیر)
taskkill /PID [PROCESS_ID] /F
```

### اگر npm install خطا داد:
```powershell
# پاک کردن cache
npm cache clean --force

# پاک کردن node_modules و دوباره نصب
cd client
Remove-Item -Recurse -Force node_modules
npm install

cd ..\server
Remove-Item -Recurse -Force node_modules
npm install
```

### اگر Git push خطا داد:
```powershell
# تنظیم Git credentials
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# دوباره تلاش برای push
git push -u origin main
```

---

## 📦 PostgreSQL Setup

### نصب PostgreSQL:
1. دانلود از: https://www.postgresql.org/download/windows/
2. نصب با تنظیمات پیش‌فرض
3. یادداشت کردن Password

### ایجاد Database:
```powershell
# باز کردن psql
psql -U postgres

# داخل psql:
CREATE DATABASE mockcity;
\q
```

یا از pgAdmin:
1. باز کردن pgAdmin
2. راست کلیک روی Databases
3. Create → Database
4. نام: `mockcity`
5. Save

---

## ✅ Checklist

- [ ] Node.js نصب شده (`node --version`)
- [ ] Git نصب شده (`git --version`)
- [ ] PostgreSQL نصب شده
- [ ] فایل‌ها در `E:\projects\mock-city-complete` هستند
- [ ] `npm install` در client اجرا شد
- [ ] `npm install` در server اجرا شد
- [ ] `server\.env` ویرایش شد
- [ ] Database `mockcity` ایجاد شد
- [ ] Git commit و push انجام شد
- [ ] Server اجرا شد (port 3001)
- [ ] Client اجرا شد (port 5173)
- [ ] مرورگر http://localhost:5173 باز شد

---

## 🎮 دستورات مفید

### مشاهده وضعیت Git:
```powershell
git status
```

### مشاهده تاریخچه:
```powershell
git log --oneline
```

### Pull کردن تغییرات:
```powershell
git pull origin main
```

### ساخت Branch جدید:
```powershell
git checkout -b feature/new-feature
```

### Switch به branch دیگر:
```powershell
git checkout main
```

### Build برای Production:
```powershell
# Client
cd client
npm run build

# Server
cd ..\server
npm run build
```

---

**موفق باشی! 🚀**

# Location: WINDOWS_SETUP.md
