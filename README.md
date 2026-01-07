# College Admission Management Portal

A full-stack college admission management system with React frontend, Python FastAPI backend, and Firebase database.

## Project Structure

```
college-portal/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   └── README.md
├── backend/           # Python FastAPI backend
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   └── firebase_config.py
└── README.md
```

## Features

- **Colleges & Courses**: Browse and filter colleges by state and course
- **Scholarships**: View available scholarships and apply
- **Loan Assistance**: Apply for education loans through partner banks
- **Admission Process**: Complete admission applications and upload documents
- **Student Portal**: Login and track application status
- **Admin Dashboard**: Manage colleges, view applications, and monitor activities
- **Enquiry System**: Submit and track enquiries
- **Chatbot**: Interactive chat support

## Prerequisites

- Node.js (v14 or higher)
- Python (v3.8 or higher)
- Firebase account and project
- Firebase service account key

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable Firestore Database
4. Enable Firebase Storage (for document uploads)
5. Go to Project Settings > Service Accounts
6. Generate a new private key and download it
7. Save the downloaded JSON file as `firebase-credentials.json` in the `backend/` directory

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env file and add your Firebase configuration:
# FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
# FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com

# Run the backend server
python main.py
# Or using uvicorn directly:
uvicorn main:app --reload --port 8000
```

The backend API will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file (optional, for custom API URL)
echo "REACT_APP_API_URL=http://localhost:8000" > .env

# Start the development server
npm start
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Colleges
- `GET /api/colleges` - Get all colleges (with optional filters: state, course)
- `GET /api/colleges/{id}` - Get a specific college
- `POST /api/colleges` - Create a new college
- `PUT /api/colleges/{id}` - Update a college
- `DELETE /api/colleges/{id}` - Delete a college

### Scholarships
- `GET /api/scholarships` - Get all scholarships
- `GET /api/scholarships/{id}` - Get a specific scholarship
- `POST /api/scholarships/apply` - Apply for a scholarship

### Loans
- `GET /api/loans` - Get loan information and bank partners
- `POST /api/loans/apply` - Submit loan application

### Applications
- `GET /api/applications` - Get all applications
- `POST /api/applications` - Create a new application
- `POST /api/applications/documents` - Upload documents

### Enquiries
- `GET /api/enquiries` - Get all enquiries
- `POST /api/enquiries` - Create a new enquiry

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

## Firebase Collections

The application uses the following Firestore collections:

- `colleges` - College information
- `scholarships` - Scholarship details
- `loan_applications` - Loan applications
- `applications` - Admission applications
- `documents` - Uploaded documents metadata
- `enquiries` - User enquiries
- `users` - User accounts

## Environment Variables

### Backend (.env)
```
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8000
```

## Development

### Running in Development Mode

**Backend:**
```bash
cd backend
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm start
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

The production build will be in the `frontend/build` directory.

**Backend:**
The FastAPI application can be deployed using any ASGI server like:
- Uvicorn
- Gunicorn with Uvicorn workers
- Docker

## Security Notes

- In production, implement proper password hashing (using bcrypt)
- Add authentication middleware (JWT tokens)
- Implement rate limiting
- Add input validation and sanitization
- Use HTTPS in production
- Secure Firebase credentials and never commit them to version control

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please create an issue in the repository.
