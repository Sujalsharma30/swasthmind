# Development Setup Guide

This guide will help you set up the SwasthMind application for local development.

## Prerequisites

- Node.js (v18 or later)
- npm or yarn
- MongoDB (local or Atlas)
- Git

## Development Architecture

The project has two ways to run during development:

### Option 1: Original Express Server (Recommended for Development)
- Frontend: Vite dev server on port 5173
- Backend: Express server on port 5000
- Use `start-dev.ps1` for Windows or create similar script for other OS

### Option 2: Vercel Development Environment
- Frontend: Vite dev server
- Backend: Vercel dev functions
- Use `vercel dev` command

## Setup Steps

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd SwasthMind5
```

### 2. Install Dependencies

**Root dependencies (Frontend):**
```bash
npm install
```

**Server dependencies (Backend):**
```bash
cd server
npm install
cd ..
```

### 3. Environment Setup

**Create `.env` in `/server` directory:**
```bash
# App Port
PORT=5000

# MongoDB connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/swasthminds?retryWrites=true&w=majority

# JWT secret for development
JWT_SECRET=your-development-jwt-secret-here
```

**Create `.env` in root directory (optional):**
```bash
# Frontend environment variables
VITE_API_BASE=http://localhost:5000
```

### 4. Database Setup

#### Option A: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create cluster and database
3. Get connection string
4. Update `MONGO_URI` in server/.env

#### Option B: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use local connection string: `mongodb://localhost:27017/swasthminds`

### 5. Start Development Servers

#### Windows (PowerShell):
```bash
./start-dev.ps1
```

#### Manual Start:
**Terminal 1 - Backend:**
```bash
cd server
npm start
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

#### Vercel Dev Environment:
```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Start dev environment
vercel dev
```

## Development URLs

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **API Endpoints**: http://localhost:5000/auth/*

## Project Structure for Development

```
├── src/                    # Frontend source
│   ├── components/         # React components
│   ├── lib/               # API client and utils
│   └── hooks/             # Custom hooks
├── server/                 # Express backend
│   ├── routes/            # API routes
│   ├── models/            # MongoDB models
│   ├── middlewares/       # Auth middleware
│   └── controllers/       # Business logic
├── api/                   # Serverless functions (production)
│   ├── auth/              # Auth endpoints
│   └── _lib/              # Shared utilities
└── client/                # Static HTML (legacy)
```

## Available Scripts

### Frontend (Root)
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backend (Server)
- `npm start` - Start Express server
- `npm run serve` - Same as start

## API Endpoints (Development)

Base URL: `http://localhost:5000`

- `GET /` - Server health check
- `POST /auth/signup` - Create user account
- `POST /auth/login` - User login
- `POST /auth/guest` - Create guest session
- `GET /auth/me` - Get current user
- `POST /auth/upgrade` - Upgrade guest account
- `POST /auth/logout` - Logout user

## Database Models

### User Model
```javascript
{
  fullName: String,
  email: String,
  password: String (hashed),
  role: String,
  isActive: Boolean,
  lastLogin: Date,
  upgradedFromGuest: Boolean,
  guestSessionId: String
}
```

### Guest Model
```javascript
{
  guestId: String,
  sessionData: {
    preferences: Object,
    chatHistory: Array,
    usageCount: Number,
    lastActivity: Date
  },
  ipAddress: String,
  userAgent: String,
  expiresAt: Date,
  isActive: Boolean
}
```

## Debugging

### Backend Debugging
- Check server console for logs
- Use MongoDB Compass for database inspection
- Test API endpoints with Postman or curl

### Frontend Debugging  
- Use browser dev tools
- Check network tab for API calls
- Use React dev tools

### Common Issues

1. **CORS Errors**: Check if backend is running and CORS is configured
2. **Database Connection**: Verify MongoDB URI and network access
3. **Port Conflicts**: Make sure ports 5000 and 5173 are available
4. **Auth Issues**: Check JWT secret is set and cookies are working

## Hot Reloading

- **Frontend**: Vite provides instant hot reload
- **Backend**: Manual restart required (or use nodemon)

## Testing

### Manual Testing
1. Start both servers
2. Open http://localhost:5173
3. Test authentication flows:
   - Guest session creation
   - User signup/login
   - Guest upgrade
   - Logout

### API Testing
Use curl or Postman to test individual endpoints:

```bash
# Test signup
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"password123"}'

# Test login
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Environment Switching

The app automatically detects the environment:
- **Development**: Uses localhost:5000 for API
- **Production**: Uses relative paths (/api/...)

This is handled in `src/lib/api.ts`:
```typescript
export const API_BASE = import.meta.env.VITE_API_BASE || 
  (import.meta.env.PROD ? '' : "http://localhost:5000");
```

## Next Steps

Once development is working:
1. Test all features locally
2. Commit changes to Git
3. Follow [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
4. Set up production environment variables
5. Deploy to Vercel

## Support

If you encounter issues:
1. Check that all dependencies are installed
2. Verify environment variables are set correctly
3. Ensure MongoDB is accessible
4. Check that both frontend and backend servers are running
5. Look at console logs for error messages
