# How to Run the College Portal Application

## Prerequisites

- ✅ Node.js installed (v14 or higher)
- ✅ Python installed (v3.8 or higher)
- ✅ Firebase project set up
- ✅ Firebase service account key downloaded

## Quick Start Guide

### Step 1: Backend Setup & Run

#### 1.1 Navigate to Backend Directory
```powershell
cd C:\college-portal\backend
```

#### 1.2 Activate Virtual Environment (if created)
```powershell
.\venv\Scripts\Activate.ps1
```

If you get an execution policy error:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\venv\Scripts\Activate.ps1
```

#### 1.3 Set Up Firebase Credentials
1. Download your Firebase service account key from Firebase Console
2. Save it as `firebase-credentials.json` in the `backend` folder
3. Create `.env` file in `backend` folder with:
   ```
   FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
   FIREBASE_STORAGE_BUCKET=education-portal-6aa20.firebasestorage.app
   ```

#### 1.4 Run Backend Server
```powershell
python main.py
```

**OR using uvicorn directly:**
```powershell
uvicorn main:app --reload --port 8000
```

✅ Backend should be running at: `http://localhost:8000`

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

---

### Step 2: Frontend Setup & Run

#### 2.1 Open a NEW Terminal/Command Prompt

#### 2.2 Navigate to Frontend Directory
```powershell
cd C:\college-portal\frontend
```

**OR use Command Prompt (cmd.exe) if PowerShell has issues:**
```cmd
cd C:\college-portal\frontend
```

#### 2.3 Install Dependencies (if not done)
```powershell
npm install
```

#### 2.4 Run Frontend Development Server
```powershell
npm start
```

✅ Frontend should be running at: `http://localhost:3000`

The browser should open automatically, or navigate to `http://localhost:3000`

---

## Running Both Servers

You need **TWO terminal windows**:

### Terminal 1 - Backend:
```powershell
cd C:\college-portal\backend
.\venv\Scripts\Activate.ps1
python main.py
```

### Terminal 2 - Frontend:
```powershell
cd C:\college-portal\frontend
npm start
```

---

## Verification

### Check Backend:
1. Open browser: `http://localhost:8000`
2. You should see: `{"message":"College Portal API","version":"1.0.0"}`
3. API docs: `http://localhost:8000/docs`

### Check Frontend:
1. Open browser: `http://localhost:3000`
2. You should see the College Portal homepage

---

## Troubleshooting

### Backend Issues:

**Problem: ModuleNotFoundError**
```powershell
# Make sure virtual environment is activated
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install fastapi uvicorn python-multipart firebase-admin python-dotenv "pydantic>=2.0" --only-binary :all: email-validator
```

**Problem: Firebase credentials not found**
- Make sure `firebase-credentials.json` is in `backend` folder
- Check `.env` file has correct path

**Problem: Port 8000 already in use**
```powershell
# Change port in main.py or use:
uvicorn main:app --reload --port 8001
```

### Frontend Issues:

**Problem: npm scripts blocked (PowerShell)**
```powershell
# Fix execution policy
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# OR use Command Prompt instead
```

**Problem: Port 3000 already in use**
- React will automatically use port 3001, 3002, etc.
- Or stop the process using port 3000

**Problem: Cannot connect to backend**
- Make sure backend is running on port 8000
- Check `frontend/.env` has: `REACT_APP_API_URL=http://localhost:8000`

---

## Complete Setup Checklist

- [ ] Backend dependencies installed
- [ ] Firebase credentials file in backend folder
- [ ] Backend `.env` file created
- [ ] Backend server running on port 8000
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Frontend server running on port 3000
- [ ] Both servers running simultaneously
- [ ] Browser opens to `http://localhost:3000`

---

## Production Build

### Frontend:
```powershell
cd frontend
npm run build
```
Build output will be in `frontend/build/`

### Backend:
Deploy using any ASGI server:
- Uvicorn
- Gunicorn with Uvicorn workers
- Docker
- Cloud platforms (Heroku, AWS, etc.)

---

## Quick Commands Reference

```powershell
# Backend
cd backend
.\venv\Scripts\Activate.ps1
python main.py

# Frontend (new terminal)
cd frontend
npm start
```

---

## Need Help?

- Check `README.md` for detailed documentation
- Check `SETUP_WINDOWS.md` for Windows-specific setup
- Check `FIREBASE_INTEGRATION.md` for Firebase setup
- Check `ISSUES_FIXED.md` for common issues and solutions

