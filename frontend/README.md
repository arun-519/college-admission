# College Portal Frontend

React frontend application for the College Admission Management Portal.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/      # Reusable components
│   │   ├── Navbar.js
│   │   ├── Footer.js
│   │   └── Chatbot.js
│   ├── pages/           # Page components
│   │   ├── Home.js
│   │   ├── Courses.js
│   │   ├── Scholarships.js
│   │   ├── Loans.js
│   │   ├── GetCollege.js
│   │   ├── Admin.js
│   │   ├── StudentPortal.js
│   │   └── Enquiry.js
│   ├── services/        # API services
│   │   └── api.js
│   ├── App.js          # Main app component
│   ├── App.css
│   ├── index.js        # Entry point
│   └── index.css
├── package.json
└── README.md
```

## Installation

```bash
npm install
```

## Running the Application

```bash
npm start
```

The app will open at `http://localhost:3000`

## Building for Production

```bash
npm run build
```

## Security Notes

There are some npm vulnerabilities reported, mostly in development dependencies:
- `react-scripts` dependencies (webpack-dev-server, svgo)
- `firebase` package (undici dependency)

These are development-time dependencies and don't affect production builds. For production:
1. Run `npm audit fix` to fix non-breaking issues
2. Consider updating `react-scripts` to a newer version if available
3. The Firebase vulnerabilities are in older versions - consider updating Firebase SDK

## Environment Variables

Create a `.env` file in the frontend directory:

```
REACT_APP_API_URL=http://localhost:8000
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App (not recommended)

