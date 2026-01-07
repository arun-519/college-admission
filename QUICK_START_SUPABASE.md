# Quick Start: Supabase Setup

## 5-Minute Setup Guide

### Step 1: Create Supabase Project (2 minutes)

1. Go to https://supabase.com/
2. Sign up/Login (free account)
3. Click **"New Project"**
4. Fill in:
   - Name: `college-portal`
   - Database Password: (save this!)
   - Region: Choose closest
5. Click **"Create"** and wait 2-3 minutes

### Step 2: Get Credentials (1 minute)

1. In Supabase Dashboard, go to **Settings** > **API**
2. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon public key** → `SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_KEY` (keep secret!)

### Step 3: Create Database Tables (1 minute)

1. Go to **SQL Editor** in Supabase Dashboard
2. Click **"New query"**
3. Copy and paste contents from `backend/supabase_schema.sql`
4. Click **"Run"**
5. ✅ Tables created!

### Step 4: Create Storage Bucket (1 minute)

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Name: `documents`
4. Make it **Public**
5. Click **"Create bucket"**

### Step 5: Configure Backend

Create `backend/.env`:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
```

Install packages:
```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install supabase postgrest httpx
```

### Step 6: Configure Frontend

Create `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key
```

Install packages:
```powershell
cd frontend
npm install @supabase/supabase-js
```

### Step 7: Switch to Supabase Backend

**Option A: Replace main.py**
```powershell
cd backend
copy main.py main_firebase_backup.py
copy main_supabase.py main.py
```

**Option B: Run separately**
```powershell
python main_supabase.py
```

### Step 8: Test It!

1. Start backend: `python main_supabase.py`
2. Start frontend: `npm start`
3. Open http://localhost:3000
4. Try creating a college in Admin panel
5. Check Supabase Dashboard > Table Editor to see data!

## That's It! 🎉

Your app is now running on Supabase!

## Need Help?

See `SUPABASE_MIGRATION.md` for detailed instructions.

## What Changed?

- ✅ Database: Firestore → PostgreSQL
- ✅ Storage: Firebase Storage → Supabase Storage  
- ✅ Backend: Firebase Admin → Supabase Python Client
- ✅ Frontend: Firebase JS → Supabase JS Client

## Benefits

- 🚀 Better performance
- 💰 Free tier available
- 🔒 Better security (Row Level Security)
- 📊 SQL queries (more powerful)
- 🔄 Real-time subscriptions built-in

