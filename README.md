# GreenRoots NGO — Volunteer Management Platform

A full-stack volunteer registration and management system built with React, Node.js, Express, and MongoDB. Features AI-powered volunteer matching, admin dashboard, impact analytics, and certificate management.

---

## Project Structure

```
greenroots/
├── backend/                    ← Node.js + Express API
│   ├── config/
│   │   ├── db.js               ← MongoDB connection
│   │   └── cloudinary.js       ← File upload config
│   ├── controllers/
│   │   ├── authController.js   ← Register, login, profile
│   │   ├── volunteerController.js
│   │   ├── campaignController.js
│   │   ├── eventController.js
│   │   ├── analyticsController.js
│   │   ├── aiController.js     ← AI matcher
│   │   └── reportController.js ← CSV exports
│   ├── middleware/
│   │   ├── auth.js             ← JWT protect + role check
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js             ← Volunteers + admins
│   │   ├── Campaign.js
│   │   ├── Event.js
│   │   └── Certificate.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── volunteerRoutes.js
│   │   ├── campaignRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── aiRoutes.js
│   │   └── reportRoutes.js
│   ├── utils/
│   │   ├── sendEmail.js
│   │   └── seeder.js           ← Seed realistic NGO data
│   ├── .env.example
│   ├── package.json
│   └── server.js               ← Entry point
│
└── frontend/                   ← React + Tailwind
    ├── src/
    │   ├── components/
    │   │   └── shared/
    │   │       ├── Navbar.jsx
    │   │       ├── Spinner.jsx
    │   │       └── StatCard.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx  ← Global auth state
    │   ├── hooks/
    │   │   └── useApi.js        ← Data fetching hook
    │   ├── pages/
    │   │   ├── Landing.jsx      ← Hero, stats, programs, CTA
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx     ← 3-step registration form
    │   │   ├── Dashboard.jsx    ← Volunteer dashboard
    │   │   ├── AdminPanel.jsx   ← Admin: approve, campaigns, assign
    │   │   ├── Analytics.jsx    ← Charts + reports
    │   │   ├── AIMatcher.jsx    ← AI volunteer matching
    │   │   ├── Campaigns.jsx    ← Public browse page
    │   │   └── NotFound.jsx
    │   ├── services/
    │   │   └── api.js           ← Axios instance
    │   ├── utils/
    │   │   └── helpers.js       ← Constants, formatters
    │   ├── App.jsx              ← Router + route guards
    │   ├── main.jsx
    │   └── index.css            ← Tailwind + custom classes
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## Local Setup (Step-by-Step)

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free) — https://cloud.mongodb.com
- Cloudinary account (free) — https://cloudinary.com
- Gmail account for SMTP (or use Mailtrap for dev)

---

### Step 1 — Clone and install

```bash
# Clone the repo
git clone https://github.com/your-username/greenroots.git
cd greenroots

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### Step 2 — Configure backend environment

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in:

```env
PORT=5000
NODE_ENV=development

# Get from MongoDB Atlas → Connect → Drivers
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/greenroots?retryWrites=true&w=majority

# Make this a long random string (any 32+ chars)
JWT_SECRET=my_super_secret_key_change_this_in_prod
JWT_EXPIRE=30d

# Get from cloudinary.com → Dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gmail: enable 2FA → App Passwords → generate one
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=noreply@greenroots.org
FROM_NAME=GreenRoots NGO

FRONTEND_URL=http://localhost:5173

# Get from console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-...
```

---

### Step 3 — Seed the database

```bash
cd backend
npm run seed
```

This creates:
- 1 admin: `admin@greenroots.org` / `Admin@1234`
- 7 volunteers (5 approved, 2 pending): `priya@example.com` / `Pass@1234`
- 4 campaigns with realistic data
- 5 events (past and upcoming)
- 4 certificates

---

### Step 4 — Run the backend

```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
```

Test it: http://localhost:5000/health → should return `{ "status": "ok" }`

---

### Step 5 — Run the frontend

```bash
cd frontend
npm run dev
# App opens at http://localhost:5173
```

---

## Routes at a Glance

| Page            | URL                | Access        |
|-----------------|--------------------|---------------|
| Landing         | `/`                | Public        |
| Campaigns       | `/campaigns`       | Public        |
| Login           | `/login`           | Guest only    |
| Register        | `/register`        | Guest only    |
| Dashboard       | `/dashboard`       | Logged in     |
| AI Matcher      | `/ai-matcher`      | Logged in     |
| Admin Panel     | `/admin`           | Admin only    |
| Analytics       | `/admin/analytics` | Admin only    |

---

## API Endpoints

### Auth
```
POST   /api/auth/register          Register volunteer
POST   /api/auth/login             Login
GET    /api/auth/me                Get current user
PUT    /api/auth/me                Update profile
PUT    /api/auth/resume            Upload resume (multipart)
POST   /api/auth/forgot-password   Send reset email
PUT    /api/auth/reset-password/:token
```

### Volunteers (Admin)
```
GET    /api/volunteers             List all (filter by status, skills)
GET    /api/volunteers/:id         Get single
PUT    /api/volunteers/:id/approve Approve
PUT    /api/volunteers/:id/reject  Reject
GET    /api/volunteers/stats       My stats (volunteer)
GET    /api/volunteers/events      My events
GET    /api/volunteers/certificates My certificates
```

### Campaigns
```
GET    /api/campaigns              Public list
GET    /api/campaigns/:id          Single campaign
POST   /api/campaigns              Create (Admin)
PUT    /api/campaigns/:id          Update (Admin)
DELETE /api/campaigns/:id          Delete (Admin)
POST   /api/campaigns/:id/assign   Assign volunteer (Admin)
PUT    /api/campaigns/:id/log-hours Log hours (Admin)
POST   /api/campaigns/:id/issue-certificate
```

### Events
```
GET    /api/events                 List
POST   /api/events/:id/register    Register (Approved volunteer)
PUT    /api/events/:id/attendance  Mark attendance (Admin)
PUT    /api/events/:id/feedback    Submit feedback (Volunteer)
```

### Analytics (Admin)
```
GET    /api/analytics/overview
GET    /api/analytics/volunteers-by-month
GET    /api/analytics/hours-by-campaign
GET    /api/analytics/domain-engagement
GET    /api/analytics/top-volunteers
GET    /api/analytics/volunteers-by-location
GET    /api/analytics/events-by-month
```

### AI
```
POST   /api/ai/match               Match volunteer to campaigns
POST   /api/ai/campaign-description Generate description (Admin)
```

### Reports (Admin)
```
GET    /api/reports/volunteers     Download CSV
GET    /api/reports/campaigns      Download CSV
GET    /api/reports/monthly-impact JSON summary
```

---

## Deployment

### Backend → Render

1. Go to https://render.com → New → Web Service
2. Connect your GitHub repo
3. Set:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
4. Add all environment variables from `.env`
5. Deploy

Your backend URL will be: `https://greenroots-api.onrender.com`

### Frontend → Vercel

1. Go to https://vercel.com → New Project
2. Import your GitHub repo
3. Set:
   - Root directory: `frontend`
   - Framework: Vite
4. Add environment variable:
   ```
   VITE_API_URL=https://greenroots-api.onrender.com/api
   ```
5. Deploy

### Update CORS after deploy

In `backend/.env` on Render, update:
```
FRONTEND_URL=https://greenroots.vercel.app
```

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS      |
| Charts     | Chart.js + react-chartjs-2        |
| Routing    | React Router v6                   |
| HTTP       | Axios                             |
| Backend    | Node.js, Express                  |
| Database   | MongoDB Atlas + Mongoose          |
| Auth       | JWT (jsonwebtoken) + bcryptjs     |
| Uploads    | Multer + Cloudinary               |
| Email      | Nodemailer (Gmail SMTP)           |
| AI         | Anthropic Claude API              |
| Deploy     | Vercel (frontend) + Render (API)  |

---

## Demo Credentials (after seeding)

| Role      | Email                    | Password     |
|-----------|--------------------------|--------------|
| Admin     | admin@greenroots.org     | Admin@1234   |
| Volunteer | priya@example.com        | Pass@1234    |
| Volunteer | arjun@example.com        | Pass@1234    |
