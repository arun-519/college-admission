# Windows Setup Guide

## Fixing PowerShell Execution Policy

The npm commands are blocked due to PowerShell execution policy. Fix it with:

### Option 1: Run PowerShell as Administrator
```powershell
# Open PowerShell as Administrator, then run:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Option 2: Use Command Prompt Instead
Open **Command Prompt** (cmd.exe) instead of PowerShell and run:
```cmd
cd frontend
npm install
npm start
```

### Option 3: Bypass for Current Session
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
```

## Backend Setup (Windows)

### Step 1: Navigate to Backend Directory
```powershell
cd C:\college-portal\backend
```

### Step 2: Create Virtual Environment
```powershell
python -m venv venv
```

### Step 3: Activate Virtual Environment
```powershell
.\venv\Scripts\Activate.ps1
```

If you get an execution policy error, run:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\venv\Scripts\Activate.ps1
```

### Step 4: Install Dependencies

**Option A: Full Installation (if Rust is available)**
```powershell
pip install -r requirements.txt
```

**Option B: Simplified Installation (no Rust dependencies)**
```powershell
pip install -r requirements-simple.txt
```

**Option C: Install packages individually (if above fails)**
```powershell
pip install fastapi==0.104.1
pip install uvicorn
pip install python-multipart
pip install firebase-admin
pip install python-dotenv
pip install pydantic
pip install email-validator
```

### Step 5: Add Firebase Credentials
1. Download your Firebase service account key
2. Save it as `firebase-credentials.json` in the `backend` folder

### Step 6: Create .env File
Create a file named `.env` in the `backend` folder with:
```
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

### Step 7: Run Backend
```powershell
python main.py
```

## Frontend Setup (Windows)

### Step 1: Navigate to Frontend Directory
```powershell
cd C:\college-portal\frontend
```

### Step 2: Install Dependencies
**Using Command Prompt (Recommended):**
```cmd
cd C:\college-portal\frontend
npm install
npm start
```

**Or fix PowerShell execution policy first, then:**
```powershell
npm install
npm start
```

## Troubleshooting

### Backend Issues

**Problem: Rust/Cargo not found**
- Solution: Use `requirements-simple.txt` instead, which avoids packages requiring Rust compilation

**Problem: ModuleNotFoundError**
- Make sure virtual environment is activated (you should see `(venv)` in your prompt)
- Try: `pip install --upgrade pip` first
- Then install packages again

**Problem: Firebase credentials not found**
- Make sure `firebase-credentials.json` is in the `backend` folder
- Check the path in `.env` file

### Frontend Issues

**Problem: npm scripts blocked**
- Use Command Prompt instead of PowerShell
- Or fix execution policy (see above)

**Problem: Port already in use**
- Backend: Change port in `main.py` (default: 8000)
- Frontend: React will automatically use next available port (3001, 3002, etc.)

## Quick Commands Reference

```powershell
# Backend
cd C:\college-portal\backend
.\venv\Scripts\Activate.ps1
pip install -r requirements-simple.txt
python main.py

# Frontend (in new terminal/Command Prompt)
cd C:\college-portal\frontend
npm install
npm start
```

