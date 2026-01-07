from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional
from pydantic import BaseModel, EmailStr
from datetime import datetime
from supabase import create_client, Client
import os
from dotenv import load_dotenv
import uuid
import httpx

# Load .env file from backend directory
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

# Initialize Supabase
supabase_url = os.getenv('SUPABASE_URL', '').strip()
supabase_key = os.getenv('SUPABASE_ANON_KEY', '').strip()
supabase_service_key = os.getenv('SUPABASE_SERVICE_KEY', '').strip() or supabase_key

import sys
# Fix encoding for Windows console
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except:
        pass

print(f"DEBUG: SUPABASE_URL = {supabase_url[:50] if supabase_url else 'None'}...", flush=True)
print(f"DEBUG: SUPABASE_ANON_KEY = {'Found' if supabase_key else 'None'}", flush=True)

if not supabase_url or not supabase_key:
    print("[WARNING] Supabase credentials not found in .env file", flush=True)
    print("Please add SUPABASE_URL and SUPABASE_ANON_KEY to backend/.env", flush=True)
    supabase: Optional[Client] = None
else:
    try:
        supabase = create_client(supabase_url, supabase_service_key)
        # Test connection
        test_result = supabase.table('colleges').select('id').limit(1).execute()
        print(f"[OK] Supabase initialized: {supabase_url}", flush=True)
        print(f"[OK] Supabase connection test: SUCCESS", flush=True)
    except Exception as e:
        print(f"[ERROR] Error initializing Supabase: {e}", flush=True)
        import traceback
        traceback.print_exc()
        supabase = None

app = FastAPI(title="College Portal API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class College(BaseModel):
    name: str
    state: str
    district: str
    course: str
    rating: int = 5
    description: Optional[str] = ""

class Scholarship(BaseModel):
    name: str
    amount: str
    eligibility: str
    deadline: str
    description: str

class LoanApplication(BaseModel):
    name: str
    email: EmailStr
    phone: str
    bank: str
    amount: float
    course: str
    college: str
    income: float
    message: Optional[str] = ""

class Enquiry(BaseModel):
    name: str
    email: EmailStr
    phone: str
    state: str
    course: str
    type: str
    message: str

class Application(BaseModel):
    studentName: str
    course: str
    college: str
    status: str = "pending"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# Helper function to check Supabase connection
def check_supabase():
    if not supabase:
        raise HTTPException(status_code=503, detail="Supabase not configured")

# Default colleges data
def get_default_colleges():
    return [
        # Tamil Nadu - Chennai District
        {
            "id": "1",
            "name": "Anna University",
            "state": "Tamil Nadu",
            "district": "Chennai",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier technical university offering world-class engineering education with excellent placement opportunities.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "2",
            "name": "Loyola College",
            "state": "Tamil Nadu",
            "district": "Chennai",
            "course": "Arts & Humanities",
            "rating": 5,
            "description": "Renowned autonomous college offering quality education in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "3",
            "name": "Madras Christian College",
            "state": "Tamil Nadu",
            "district": "Chennai",
            "course": "Science",
            "rating": 4,
            "description": "Established institution offering comprehensive science and arts programs with excellent faculty.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        # Tamil Nadu - Coimbatore District
        {
            "id": "4",
            "name": "PSG College of Technology",
            "state": "Tamil Nadu",
            "district": "Coimbatore",
            "course": "Engineering",
            "rating": 5,
            "description": "Leading engineering college known for innovative curriculum and strong industry connections.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "5",
            "name": "Coimbatore Institute of Technology",
            "state": "Tamil Nadu",
            "district": "Coimbatore",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering institute offering quality technical education with excellent placement record.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "6",
            "name": "Government College of Technology",
            "state": "Tamil Nadu",
            "district": "Coimbatore",
            "course": "Engineering",
            "rating": 4,
            "description": "Government engineering college providing affordable quality education in various engineering disciplines.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Tamil Nadu - Madurai District
        {
            "id": "7",
            "name": "Madurai Kamaraj University",
            "state": "Tamil Nadu",
            "district": "Madurai",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering diverse programs in arts, science, and humanities with research focus.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "8",
            "name": "Thiagarajar College of Engineering",
            "state": "Tamil Nadu",
            "district": "Madurai",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier engineering college known for academic excellence and strong industry partnerships.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "9",
            "name": "American College",
            "state": "Tamil Nadu",
            "district": "Madurai",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Historic institution offering quality education in arts, science, and commerce programs.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        # Kerala - Thiruvananthapuram District
        {
            "id": "10",
            "name": "University of Kerala",
            "state": "Kerala",
            "district": "Thiruvananthapuram",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering comprehensive programs in arts, science, and humanities.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "11",
            "name": "College of Engineering, Trivandrum",
            "state": "Kerala",
            "district": "Thiruvananthapuram",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier government engineering college offering quality technical education with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "12",
            "name": "Government Medical College, Thiruvananthapuram",
            "state": "Kerala",
            "district": "Thiruvananthapuram",
            "course": "Medical",
            "rating": 5,
            "description": "Top-ranked government medical college known for excellence in medical education and patient care.",
            "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
        },
        # Kerala - Ernakulam District
        {
            "id": "13",
            "name": "Cochin University of Science and Technology",
            "state": "Kerala",
            "district": "Ernakulam",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier technical university offering world-class engineering and technology programs.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "14",
            "name": "St. Teresa's College",
            "state": "Kerala",
            "district": "Ernakulam",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Renowned women's college offering quality education in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "15",
            "name": "Maharaja's College",
            "state": "Kerala",
            "district": "Ernakulam",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Historic institution offering comprehensive programs in arts, science, and humanities.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        # Kerala - Kozhikode District
        {
            "id": "16",
            "name": "National Institute of Technology Calicut",
            "state": "Kerala",
            "district": "Kozhikode",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier NIT offering world-class engineering education with excellent placement opportunities.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "17",
            "name": "Farook College",
            "state": "Kerala",
            "district": "Kozhikode",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Reputed autonomous college offering quality education in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "18",
            "name": "Government Medical College, Kozhikode",
            "state": "Kerala",
            "district": "Kozhikode",
            "course": "Medical",
            "rating": 5,
            "description": "Top government medical college known for excellence in medical education and research.",
            "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
        },
        # Karnataka - Bengaluru Urban District
        {
            "id": "19",
            "name": "Indian Institute of Science",
            "state": "Karnataka",
            "district": "Bengaluru Urban",
            "course": "Science",
            "rating": 5,
            "description": "Premier research institution offering world-class science and engineering programs.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "20",
            "name": "Bangalore University",
            "state": "Karnataka",
            "district": "Bengaluru Urban",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering diverse programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "21",
            "name": "Christ University",
            "state": "Karnataka",
            "district": "Bengaluru Urban",
            "course": "Business Administration",
            "rating": 5,
            "description": "Premier private university offering quality MBA and business programs with global recognition.",
            "image": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop"
        },
        # Karnataka - Mysuru District
        {
            "id": "22",
            "name": "University of Mysore",
            "state": "Karnataka",
            "district": "Mysuru",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Historic state university offering comprehensive programs in arts, science, and humanities.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "23",
            "name": "JSS Medical College",
            "state": "Karnataka",
            "district": "Mysuru",
            "course": "Medical",
            "rating": 5,
            "description": "Reputed medical college known for excellence in medical education and patient care.",
            "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
        },
        {
            "id": "24",
            "name": "Vidyavardhaka College of Engineering",
            "state": "Karnataka",
            "district": "Mysuru",
            "course": "Engineering",
            "rating": 4,
            "description": "Leading engineering college offering quality technical education with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Karnataka - Dharwad District
        {
            "id": "25",
            "name": "Karnatak University",
            "state": "Karnataka",
            "district": "Dharwad",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering diverse programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "26",
            "name": "SDM College of Engineering and Technology",
            "state": "Karnataka",
            "district": "Dharwad",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering college offering quality technical education with strong industry connections.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "27",
            "name": "KLE Technological University",
            "state": "Karnataka",
            "district": "Dharwad",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier technical university offering world-class engineering programs with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Andhra Pradesh - Visakhapatnam District
        {
            "id": "28",
            "name": "Andhra University",
            "state": "Andhra Pradesh",
            "district": "Visakhapatnam",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Premier state university offering comprehensive programs in arts, science, and engineering.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "29",
            "name": "GITAM University",
            "state": "Andhra Pradesh",
            "district": "Visakhapatnam",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier private university offering world-class engineering and technology programs.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "30",
            "name": "GVP College of Engineering",
            "state": "Andhra Pradesh",
            "district": "Visakhapatnam",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering college offering quality technical education with excellent placement record.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Andhra Pradesh - Chittoor District
        {
            "id": "31",
            "name": "Sri Venkateswara University",
            "state": "Andhra Pradesh",
            "district": "Chittoor",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering diverse programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "32",
            "name": "Sree Vidyanikethan Engineering College",
            "state": "Andhra Pradesh",
            "district": "Chittoor",
            "course": "Engineering",
            "rating": 4,
            "description": "Leading engineering college offering quality technical education with strong industry partnerships.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "33",
            "name": "SV College of Engineering",
            "state": "Andhra Pradesh",
            "district": "Chittoor",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering college known for academic excellence and excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Andhra Pradesh - Guntur District
        {
            "id": "34",
            "name": "Acharya Nagarjuna University",
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering comprehensive programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "35",
            "name": "RVR & JC College of Engineering",
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier engineering college offering world-class technical education with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "36",
            "name": "Katuri Medical College",
            "state": "Andhra Pradesh",
            "district": "Guntur",
            "course": "Medical",
            "rating": 4,
            "description": "Reputed medical college known for excellence in medical education and patient care.",
            "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
        },
        # Telangana - Hyderabad District
        {
            "id": "37",
            "name": "Osmania University",
            "state": "Telangana",
            "district": "Hyderabad",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "Historic state university offering comprehensive programs in arts, science, and engineering.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "38",
            "name": "University of Hyderabad",
            "state": "Telangana",
            "district": "Hyderabad",
            "course": "Science",
            "rating": 5,
            "description": "Premier central university offering world-class programs in science, arts, and humanities.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "39",
            "name": "Jawaharlal Nehru Technological University",
            "state": "Telangana",
            "district": "Hyderabad",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier technical university offering world-class engineering education with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Telangana - Warangal District
        {
            "id": "40",
            "name": "Kakatiya University",
            "state": "Telangana",
            "district": "Warangal",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering diverse programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "41",
            "name": "National Institute of Technology Warangal",
            "state": "Telangana",
            "district": "Warangal",
            "course": "Engineering",
            "rating": 5,
            "description": "Premier NIT offering world-class engineering education with excellent placement opportunities.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "42",
            "name": "SR Engineering College",
            "state": "Telangana",
            "district": "Warangal",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering college offering quality technical education with strong industry connections.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        # Telangana - Nalgonda District
        {
            "id": "43",
            "name": "Mahatma Gandhi University",
            "state": "Telangana",
            "district": "Nalgonda",
            "course": "Arts & Humanities",
            "rating": 4,
            "description": "State university offering comprehensive programs in arts, science, and commerce.",
            "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
        },
        {
            "id": "44",
            "name": "Nalgonda Institute of Technology",
            "state": "Telangana",
            "district": "Nalgonda",
            "course": "Engineering",
            "rating": 4,
            "description": "Leading engineering college offering quality technical education with excellent placements.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        },
        {
            "id": "45",
            "name": "Sri Venkateswara Engineering College",
            "state": "Telangana",
            "district": "Nalgonda",
            "course": "Engineering",
            "rating": 4,
            "description": "Reputed engineering college known for academic excellence and strong industry partnerships.",
            "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
        }
    ]

# Colleges API
@app.get("/api/colleges")
async def get_colleges(state: Optional[str] = None, district: Optional[str] = None, course: Optional[str] = None):
    try:
        # Try to get colleges from database if Supabase is configured
        data = []
        if supabase:
            try:
                query = supabase.table('colleges').select('*')
                
                if state:
                    query = query.eq('state', state)
                if district:
                    query = query.eq('district', district)
                if course:
                    query = query.eq('course', course)
                
                response = query.execute()
                data = response.data if response.data else []
            except Exception as db_error:
                print(f"[WARNING] Database query failed: {db_error}", flush=True)
                data = []
        
        # If no colleges in database, use default colleges
        if not data or len(data) == 0:
            default_colleges = get_default_colleges()
            
            # Apply filters to default colleges
            filtered_colleges = default_colleges
            if state:
                filtered_colleges = [c for c in filtered_colleges if c.get('state', '').lower() == state.lower()]
            if district:
                filtered_colleges = [c for c in filtered_colleges if c.get('district', '').lower() == district.lower()]
            if course:
                filtered_colleges = [c for c in filtered_colleges if c.get('course', '').lower() == course.lower()]
            
            return filtered_colleges
        else:
                {
                    "name": "Loyola College",
                    "state": "Tamil Nadu",
                    "district": "Chennai",
                    "course": "Arts & Humanities",
                    "rating": 5,
                    "description": "Renowned autonomous college offering quality education in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Madras Christian College",
                    "state": "Tamil Nadu",
                    "district": "Chennai",
                    "course": "Science",
                    "rating": 4,
                    "description": "Established institution offering comprehensive science and arts programs with excellent faculty.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                # Tamil Nadu - Coimbatore District
                {
                    "name": "PSG College of Technology",
                    "state": "Tamil Nadu",
                    "district": "Coimbatore",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Leading engineering college known for innovative curriculum and strong industry connections.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Coimbatore Institute of Technology",
                    "state": "Tamil Nadu",
                    "district": "Coimbatore",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering institute offering quality technical education with excellent placement record.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Government College of Technology",
                    "state": "Tamil Nadu",
                    "district": "Coimbatore",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Government engineering college providing affordable quality education in various engineering disciplines.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Tamil Nadu - Madurai District
                {
                    "name": "Madurai Kamaraj University",
                    "state": "Tamil Nadu",
                    "district": "Madurai",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering diverse programs in arts, science, and humanities with research focus.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Thiagarajar College of Engineering",
                    "state": "Tamil Nadu",
                    "district": "Madurai",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier engineering college known for academic excellence and strong industry partnerships.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "American College",
                    "state": "Tamil Nadu",
                    "district": "Madurai",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Historic institution offering quality education in arts, science, and commerce programs.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                # Kerala - Thiruvananthapuram District
                {
                    "name": "University of Kerala",
                    "state": "Kerala",
                    "district": "Thiruvananthapuram",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering comprehensive programs in arts, science, and humanities.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "College of Engineering, Trivandrum",
                    "state": "Kerala",
                    "district": "Thiruvananthapuram",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier government engineering college offering quality technical education with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Government Medical College, Thiruvananthapuram",
                    "state": "Kerala",
                    "district": "Thiruvananthapuram",
                    "course": "Medical",
                    "rating": 5,
                    "description": "Top-ranked government medical college known for excellence in medical education and patient care.",
                    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
                },
                # Kerala - Ernakulam District
                {
                    "name": "Cochin University of Science and Technology",
                    "state": "Kerala",
                    "district": "Ernakulam",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier technical university offering world-class engineering and technology programs.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "St. Teresa's College",
                    "state": "Kerala",
                    "district": "Ernakulam",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Renowned women's college offering quality education in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Maharaja's College",
                    "state": "Kerala",
                    "district": "Ernakulam",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Historic institution offering comprehensive programs in arts, science, and humanities.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                # Kerala - Kozhikode District
                {
                    "name": "National Institute of Technology Calicut",
                    "state": "Kerala",
                    "district": "Kozhikode",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier NIT offering world-class engineering education with excellent placement opportunities.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Farook College",
                    "state": "Kerala",
                    "district": "Kozhikode",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Reputed autonomous college offering quality education in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Government Medical College, Kozhikode",
                    "state": "Kerala",
                    "district": "Kozhikode",
                    "course": "Medical",
                    "rating": 5,
                    "description": "Top government medical college known for excellence in medical education and research.",
                    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
                },
                # Karnataka - Bengaluru Urban District
                {
                    "name": "Indian Institute of Science",
                    "state": "Karnataka",
                    "district": "Bengaluru Urban",
                    "course": "Science",
                    "rating": 5,
                    "description": "Premier research institution offering world-class science and engineering programs.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Bangalore University",
                    "state": "Karnataka",
                    "district": "Bengaluru Urban",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering diverse programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Christ University",
                    "state": "Karnataka",
                    "district": "Bengaluru Urban",
                    "course": "Business Administration",
                    "rating": 5,
                    "description": "Premier private university offering quality MBA and business programs with global recognition.",
                    "image": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop"
                },
                # Karnataka - Mysuru District
                {
                    "name": "University of Mysore",
                    "state": "Karnataka",
                    "district": "Mysuru",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Historic state university offering comprehensive programs in arts, science, and humanities.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "JSS Medical College",
                    "state": "Karnataka",
                    "district": "Mysuru",
                    "course": "Medical",
                    "rating": 5,
                    "description": "Reputed medical college known for excellence in medical education and patient care.",
                    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Vidyavardhaka College of Engineering",
                    "state": "Karnataka",
                    "district": "Mysuru",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Leading engineering college offering quality technical education with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Karnataka - Dharwad District
                {
                    "name": "Karnatak University",
                    "state": "Karnataka",
                    "district": "Dharwad",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering diverse programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "SDM College of Engineering and Technology",
                    "state": "Karnataka",
                    "district": "Dharwad",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering college offering quality technical education with strong industry connections.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "KLE Technological University",
                    "state": "Karnataka",
                    "district": "Dharwad",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier technical university offering world-class engineering programs with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Andhra Pradesh - Visakhapatnam District
                {
                    "name": "Andhra University",
                    "state": "Andhra Pradesh",
                    "district": "Visakhapatnam",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Premier state university offering comprehensive programs in arts, science, and engineering.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "GITAM University",
                    "state": "Andhra Pradesh",
                    "district": "Visakhapatnam",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier private university offering world-class engineering and technology programs.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "GVP College of Engineering",
                    "state": "Andhra Pradesh",
                    "district": "Visakhapatnam",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering college offering quality technical education with excellent placement record.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Andhra Pradesh - Chittoor District
                {
                    "name": "Sri Venkateswara University",
                    "state": "Andhra Pradesh",
                    "district": "Chittoor",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering diverse programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Sree Vidyanikethan Engineering College",
                    "state": "Andhra Pradesh",
                    "district": "Chittoor",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Leading engineering college offering quality technical education with strong industry partnerships.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "SV College of Engineering",
                    "state": "Andhra Pradesh",
                    "district": "Chittoor",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering college known for academic excellence and excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Andhra Pradesh - Guntur District
                {
                    "name": "Acharya Nagarjuna University",
                    "state": "Andhra Pradesh",
                    "district": "Guntur",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering comprehensive programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "RVR & JC College of Engineering",
                    "state": "Andhra Pradesh",
                    "district": "Guntur",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier engineering college offering world-class technical education with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Katuri Medical College",
                    "state": "Andhra Pradesh",
                    "district": "Guntur",
                    "course": "Medical",
                    "rating": 4,
                    "description": "Reputed medical college known for excellence in medical education and patient care.",
                    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop"
                },
                # Telangana - Hyderabad District
                {
                    "name": "Osmania University",
                    "state": "Telangana",
                    "district": "Hyderabad",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "Historic state university offering comprehensive programs in arts, science, and engineering.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "University of Hyderabad",
                    "state": "Telangana",
                    "district": "Hyderabad",
                    "course": "Science",
                    "rating": 5,
                    "description": "Premier central university offering world-class programs in science, arts, and humanities.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Jawaharlal Nehru Technological University",
                    "state": "Telangana",
                    "district": "Hyderabad",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier technical university offering world-class engineering education with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Telangana - Warangal District
                {
                    "name": "Kakatiya University",
                    "state": "Telangana",
                    "district": "Warangal",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering diverse programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "National Institute of Technology Warangal",
                    "state": "Telangana",
                    "district": "Warangal",
                    "course": "Engineering",
                    "rating": 5,
                    "description": "Premier NIT offering world-class engineering education with excellent placement opportunities.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "SR Engineering College",
                    "state": "Telangana",
                    "district": "Warangal",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering college offering quality technical education with strong industry connections.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                # Telangana - Nalgonda District
                {
                    "name": "Mahatma Gandhi University",
                    "state": "Telangana",
                    "district": "Nalgonda",
                    "course": "Arts & Humanities",
                    "rating": 4,
                    "description": "State university offering comprehensive programs in arts, science, and commerce.",
                    "image": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop"
                },
                {
                    "name": "Nalgonda Institute of Technology",
                    "state": "Telangana",
                    "district": "Nalgonda",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Leading engineering college offering quality technical education with excellent placements.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                },
                {
                    "name": "Sri Venkateswara Engineering College",
                    "state": "Telangana",
                    "district": "Nalgonda",
                    "course": "Engineering",
                    "rating": 4,
                    "description": "Reputed engineering college known for academic excellence and strong industry partnerships.",
                    "image": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop"
                }
            ]
            
            # Try to insert default colleges into database if Supabase is available
            if supabase:
                try:
                    for college in filtered_colleges:
                        if 'id' not in college:  # Only insert if not already in DB
                            college_copy = college.copy()
                            college_copy['created_at'] = datetime.now().isoformat()
                            supabase.table('colleges').insert(college_copy).execute()
                    print("[INFO] Default colleges seeded successfully", flush=True)
                except Exception as seed_error:
                    print(f"[WARNING] Could not seed default colleges: {seed_error}", flush=True)
            
            return filtered_colleges
        else:
            # Add images to colleges that don't have them
            for college in data:
                if not college.get('image'):
                    name = college.get('name', '').lower()
                    course = college.get('course', '').lower()
                    if 'iit' in name or 'nit' in name or 'bits' in name or 'engineering' in course:
                        college['image'] = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop'
                    elif 'medical' in name or 'aiims' in name or 'cmc' in name or 'medical' in course:
                        college['image'] = 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop'
                    elif 'iim' in name or 'business' in course or 'mba' in course:
                        college['image'] = 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop'
                    elif 'law' in name or 'nls' in name or 'law' in course:
                        college['image'] = 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=600&fit=crop'
                    else:
                        college['image'] = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop'
        
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/colleges/{college_id}")
async def get_college(college_id: str):
    try:
        check_supabase()
        
        response = supabase.table('colleges').select('*').eq('id', college_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="College not found")
        
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/colleges")
async def create_college(college: College):
    try:
        check_supabase()
        
        college_data = college.dict()
        college_data['created_at'] = datetime.now().isoformat()
        
        response = supabase.table('colleges').insert(college_data).execute()
        
        return {"id": response.data[0]['id'], "message": "College created successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/colleges/{college_id}")
async def update_college(college_id: str, college: College):
    try:
        check_supabase()
        
        college_data = college.dict()
        college_data['updated_at'] = datetime.now().isoformat()
        
        response = supabase.table('colleges').update(college_data).eq('id', college_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="College not found")
        
        return {"message": "College updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/colleges/{college_id}")
async def delete_college(college_id: str):
    try:
        check_supabase()
        
        response = supabase.table('colleges').delete().eq('id', college_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="College not found")
        
        return {"message": "College deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Scholarships API
@app.get("/api/scholarships")
async def get_scholarships():
    try:
        check_supabase()
        
        response = supabase.table('scholarships').select('*').execute()
        
        if not response.data:
            # Return default scholarships if none exist
            return [
                {
                    "id": "1",
                    "name": "Merit-Based Scholarship",
                    "amount": "Up to ₹50,000 per year",
                    "eligibility": "Minimum 90% in 12th grade",
                    "deadline": "March 31, 2024",
                    "description": "Rewards academic excellence with financial support for deserving students."
                },
                {
                    "id": "2",
                    "name": "Need-Based Scholarship",
                    "amount": "Up to ₹75,000 per year",
                    "eligibility": "Family income below ₹5 lakhs",
                    "deadline": "April 15, 2024",
                    "description": "Supports students from economically disadvantaged backgrounds."
                },
                {
                    "id": "3",
                    "name": "Sports Scholarship",
                    "amount": "Up to ₹30,000 per year",
                    "eligibility": "State/National level sports achievements",
                    "deadline": "May 1, 2024",
                    "description": "Encourages talented athletes to pursue higher education."
                },
                {
                    "id": "4",
                    "name": "Minority Scholarship",
                    "amount": "Up to ₹60,000 per year",
                    "eligibility": "Students from minority communities",
                    "deadline": "April 30, 2024",
                    "description": "Promotes education among minority communities."
                }
            ]
        
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/scholarships/{scholarship_id}")
async def get_scholarship(scholarship_id: str):
    try:
        check_supabase()
        
        response = supabase.table('scholarships').select('*').eq('id', scholarship_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="Scholarship not found")
        
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/scholarships/apply")
async def apply_scholarship(application: dict):
    try:
        check_supabase()
        
        application['created_at'] = datetime.now().isoformat()
        application['status'] = 'pending'
        
        response = supabase.table('scholarship_applications').insert(application).execute()
        
        return {"id": response.data[0]['id'], "message": "Scholarship application submitted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Loans API
@app.get("/api/loans")
async def get_loans():
    return {
        "banks": [
            {"name": "State Bank of India", "rate": "8.5% - 10.5%", "max": "₹20 Lakhs", "fee": "Nil"},
            {"name": "HDFC Bank", "rate": "9.0% - 11.0%", "max": "₹25 Lakhs", "fee": "₹1,000"},
            {"name": "ICICI Bank", "rate": "8.75% - 10.75%", "max": "₹30 Lakhs", "fee": "₹1,500"},
            {"name": "Axis Bank", "rate": "9.25% - 11.25%", "max": "₹20 Lakhs", "fee": "₹1,000"},
            {"name": "Punjab National Bank", "rate": "8.5% - 10.0%", "max": "₹15 Lakhs", "fee": "Nil"},
            {"name": "Bank of Baroda", "rate": "8.75% - 10.5%", "max": "₹20 Lakhs", "fee": "₹500"}
        ]
    }

@app.post("/api/loans/apply")
async def apply_loan(loan: LoanApplication):
    try:
        check_supabase()
        
        loan_data = loan.dict()
        loan_data['created_at'] = datetime.now().isoformat()
        loan_data['status'] = 'pending'
        
        response = supabase.table('loan_applications').insert(loan_data).execute()
        
        return {"id": response.data[0]['id'], "message": "Loan application submitted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Applications API
@app.get("/api/applications")
async def get_applications():
    try:
        check_supabase()
        
        response = supabase.table('applications').select('*').execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/applications")
async def create_application(application: Application):
    try:
        check_supabase()
        
        app_data = application.dict()
        app_data['created_at'] = datetime.now().isoformat()
        app_data['date'] = datetime.now().strftime('%Y-%m-%d')
        
        response = supabase.table('applications').insert(app_data).execute()
        
        return {"id": response.data[0]['id'], "message": "Application created successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/applications/documents")
async def upload_documents(
    name: str = Form(...),
    application: str = Form(...),
    file_10th: Optional[UploadFile] = File(None),
    file_12th: Optional[UploadFile] = File(None),
    file_id: Optional[UploadFile] = File(None),
    file_photo: Optional[UploadFile] = File(None),
    file_caste: Optional[UploadFile] = File(None),
    file_income: Optional[UploadFile] = File(None)
):
    try:
        check_supabase()
        
        uploaded_files = {}
        files_to_upload = {
            '10th': file_10th,
            '12th': file_12th,
            'id': file_id,
            'photo': file_photo,
            'caste': file_caste,
            'income': file_income
        }
        
        # Upload files to Supabase Storage
        for doc_type, file in files_to_upload.items():
            if file and file.filename:
                try:
                    file_uuid = str(uuid.uuid4())
                    file_extension = file.filename.split('.')[-1] if '.' in file.filename else ''
                    file_path = f'documents/{application}/{doc_type}_{file_uuid}.{file_extension}'
                    
                    # Read file content
                    file_content = await file.read()
                    
                    # Upload to Supabase Storage
                    response = supabase.storage.from_('documents').upload(
                        file_path,
                        file_content,
                        file_options={"content-type": file.content_type or 'application/octet-stream'}
                    )
                    
                    # Get public URL
                    url_response = supabase.storage.from_('documents').get_public_url(file_path)
                    uploaded_files[doc_type] = url_response
                    
                    print(f"[OK] Uploaded {doc_type}: {file_path}")
                except Exception as file_error:
                    error_msg = str(file_error)
                    print(f"[ERROR] Error uploading {doc_type}: {error_msg}")
                    uploaded_files[doc_type] = f"metadata_only_{doc_type}_{file.filename}"
        
        # Save document metadata to database
        doc_data = {
            'name': name,
            'application_number': application,
            'files': uploaded_files,
            'uploaded_at': datetime.now().isoformat(),
            'file_count': len([f for f in files_to_upload.values() if f and f.filename])
        }
        
        response = supabase.table('documents').insert(doc_data).execute()
        
        return {
            "id": response.data[0]['id'],
            "message": "Documents uploaded successfully",
            "files": uploaded_files
        }
    except Exception as e:
        error_msg = str(e)
        print(f"Upload error: {error_msg}")
        raise HTTPException(status_code=500, detail=f"Error uploading documents: {error_msg}")

# Enquiries API
@app.get("/api/enquiries")
async def get_enquiries():
    try:
        check_supabase()
        
        response = supabase.table('enquiries').select('*').execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/enquiries")
async def create_enquiry(enquiry: Enquiry):
    try:
        check_supabase()
        
        enquiry_data = enquiry.dict()
        enquiry_data['created_at'] = datetime.now().isoformat()
        enquiry_data['status'] = 'new'
        
        response = supabase.table('enquiries').insert(enquiry_data).execute()
        
        return {"id": response.data[0]['id'], "message": "Enquiry submitted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Auth API
@app.post("/api/auth/login")
async def login(login_data: LoginRequest):
    try:
        check_supabase()
        
        # Use Supabase Auth
        response = supabase.auth.sign_in_with_password({
            "email": login_data.email,
            "password": login_data.password
        })
        
        if response.user:
            return {
                "message": "Login successful",
                "user": {
                    "id": response.user.id,
                    "email": response.user.email
                },
                "session": response.session.dict() if response.session else None
            }
        else:
            raise HTTPException(status_code=401, detail="Invalid credentials")
    except Exception as e:
        error_msg = str(e)
        if "Invalid login credentials" in error_msg:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/auth/register")
async def register(user_data: dict):
    try:
        check_supabase()
        
        # Use Supabase Auth
        response = supabase.auth.sign_up({
            "email": user_data.get('email'),
            "password": user_data.get('password'),
            "options": {
                "data": {
                    "name": user_data.get('name', ''),
                    "phone": user_data.get('phone', '')
                }
            }
        })
        
        return {
            "id": response.user.id if response.user else None,
            "message": "Registration successful"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "College Portal API", "version": "1.0.0", "database": "Supabase"}

@app.get("/api/health")
async def health_check():
    """Check if Supabase is configured and working"""
    if not supabase:
        return {
            "status": "error",
            "supabase_configured": False,
            "message": "Supabase not configured"
        }
    try:
        # Test connection
        test_result = supabase.table('colleges').select('id').limit(1).execute()
        return {
            "status": "ok",
            "supabase_configured": True,
            "supabase_url": supabase_url,
            "connection_test": "success"
        }
    except Exception as e:
        return {
            "status": "error",
            "supabase_configured": True,
            "connection_test": "failed",
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

