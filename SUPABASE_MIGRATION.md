# Migration Guide: Firebase to Supabase

This guide will help you migrate from Firebase to Supabase.

## Why Supabase?

- ✅ **PostgreSQL Database** - More powerful than Firestore
- ✅ **Built-in Storage** - File storage with better management
- ✅ **Real-time Subscriptions** - Built-in real-time features
- ✅ **Row Level Security** - Better security model
- ✅ **SQL Queries** - Use familiar SQL instead of NoSQL
- ✅ **Open Source** - Self-hostable option available

## Step 1: Create Supabase Project

1. Go to [Supabase](https://supabase.com/)
2. Sign up/Login with GitHub
3. Click **"New Project"**
4. Fill in:
   - **Name:** college-portal
   - **Database Password:** (choose a strong password)
   - **Region:** Choose closest to you
5. Click **"Create new project"**
6. Wait for project to be created (2-3 minutes)

## Step 2: Get Supabase Credentials

1. In your Supabase project dashboard
2. Go to **Settings** > **API**
3. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (for frontend)
   - **service_role key** (for backend - keep secret!)

## Step 3: Backend Setup

### 3.1 Install Supabase Python Client

```powershell
cd C:\college-portal\backend
.\venv\Scripts\Activate.ps1
pip install supabase postgrest httpx
```

### 3.2 Update .env File

Create/update `backend/.env`:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_KEY=your-service-role-key-here
```

### 3.3 Switch to Supabase Backend

**Option A: Replace main.py**
```powershell
# Backup current main.py
copy main.py main_firebase.py

# Use Supabase version
copy main_supabase.py main.py
```

**Option B: Keep both and rename**
- Keep `main.py` for Firebase
- Use `main_supabase.py` for Supabase
- Run: `python main_supabase.py`

## Step 4: Frontend Setup

### 4.1 Install Supabase JS Client

```powershell
cd C:\college-portal\frontend
npm install @supabase/supabase-js
npm uninstall firebase
```

### 4.2 Update .env File

Create/update `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4.3 Update Imports (Optional)

If you want to use direct Supabase access instead of API:

```javascript
// Replace Firebase imports
// import { db } from './config/firebase';

// With Supabase
import { supabase } from './config/supabase';
```

## Step 5: Create Database Tables

Go to Supabase Dashboard > **SQL Editor** and run:

```sql
-- Colleges Table
CREATE TABLE colleges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  course TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Scholarships Table
CREATE TABLE scholarships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  amount TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  deadline TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Applications Table
CREATE TABLE applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  course TEXT NOT NULL,
  college TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Loan Applications Table
CREATE TABLE loan_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  bank TEXT NOT NULL,
  amount DECIMAL NOT NULL,
  course TEXT NOT NULL,
  college TEXT NOT NULL,
  income DECIMAL NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enquiries Table
CREATE TABLE enquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  state TEXT NOT NULL,
  course TEXT NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents Table
CREATE TABLE documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  application_number TEXT NOT NULL,
  files JSONB,
  file_count INTEGER,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scholarship Applications Table
CREATE TABLE scholarship_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  email TEXT NOT NULL,
  scholarship_id TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (optional, for production)
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_applications ENABLE ROW LEVEL SECURITY;

-- Create policies (allow public read for colleges and scholarships)
CREATE POLICY "Public read access" ON colleges FOR SELECT USING (true);
CREATE POLICY "Public read access" ON scholarships FOR SELECT USING (true);
```

## Step 6: Set Up Storage Bucket

1. Go to Supabase Dashboard > **Storage**
2. Click **"New bucket"**
3. Name: `documents`
4. Make it **Public** (or set up policies)
5. Click **"Create bucket"**

## Step 7: Test the Migration

### 7.1 Test Backend

```powershell
cd backend
python main_supabase.py
```

Should see:
```
✓ Supabase initialized: https://your-project.supabase.co
```

### 7.2 Test Frontend

```powershell
cd frontend
npm start
```

### 7.3 Test API

1. Open `http://localhost:8000/docs`
2. Try creating a college
3. Check Supabase Dashboard > Table Editor to see the data

## Step 8: Data Migration (If You Have Existing Data)

If you have data in Firebase, you'll need to export and import:

### Export from Firebase:
1. Use Firebase Console to export data
2. Or use Firebase Admin SDK to read all documents

### Import to Supabase:
1. Use Supabase Dashboard > Table Editor > Import
2. Or use the Supabase API to insert data

## Differences: Firebase vs Supabase

| Feature | Firebase | Supabase |
|---------|----------|----------|
| Database | Firestore (NoSQL) | PostgreSQL (SQL) |
| Storage | Firebase Storage | Supabase Storage |
| Auth | Firebase Auth | Supabase Auth |
| Real-time | Firestore listeners | Supabase subscriptions |
| Queries | Firestore queries | SQL queries |
| Pricing | Pay per use | Free tier + usage |

## Benefits of Supabase

1. **SQL Queries** - More powerful than Firestore queries
2. **Better Performance** - PostgreSQL is faster for complex queries
3. **Real-time** - Built-in real-time subscriptions
4. **Storage Policies** - Better file access control
5. **Open Source** - Can self-host if needed
6. **Better Developer Experience** - SQL is more familiar

## Troubleshooting

### Backend Issues:

**Problem: Module not found**
```powershell
pip install supabase postgrest httpx
```

**Problem: Connection error**
- Check SUPABASE_URL and keys in .env
- Make sure project is active in Supabase

### Frontend Issues:

**Problem: Supabase not initialized**
- Check REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in .env
- Restart frontend server after adding .env

### Database Issues:

**Problem: Table doesn't exist**
- Run the SQL scripts in Supabase SQL Editor
- Check table names match exactly

## Next Steps

1. ✅ Create Supabase project
2. ✅ Set up credentials
3. ✅ Create database tables
4. ✅ Set up storage bucket
5. ✅ Test the application
6. ✅ Migrate existing data (if any)

## Files Created

- ✅ `backend/main_supabase.py` - Supabase backend
- ✅ `frontend/src/config/supabase.js` - Supabase config
- ✅ `frontend/src/services/supabaseService.js` - Supabase services
- ✅ Updated `requirements.txt` - Added Supabase packages
- ✅ Updated `package.json` - Added Supabase JS client

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com/)
- [Supabase GitHub](https://github.com/supabase/supabase)

Your application is now ready to use Supabase! 🎉

