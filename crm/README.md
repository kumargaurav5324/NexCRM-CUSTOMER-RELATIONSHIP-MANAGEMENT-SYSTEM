# 🚀 NexCRM — Full Stack Customer Relationship Manager

A complete, production-ready CRM built with **Node.js + Express + MongoDB + React**.

---

## 📁 Project Structure

```
crm/
├── backend/
│   ├── models/          # Mongoose schemas
│   │   ├── User.js
│   │   ├── Customer.js
│   │   ├── Lead.js
│   │   ├── Note.js
│   │   └── FollowUp.js
│   ├── routes/          # Express API routes
│   │   ├── auth.js
│   │   ├── customers.js
│   │   ├── leads.js
│   │   ├── notes.js
│   │   ├── followups.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js      # JWT middleware
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Customers.js
│   │   │   ├── CustomerDetail.js
│   │   │   ├── Leads.js
│   │   │   ├── Pipeline.js
│   │   │   └── FollowUps.js
│   │   ├── components/
│   │   │   └── Layout.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── setup.sh             # Mac/Linux setup
├── setup.bat            # Windows setup
└── README.md
```

---

## ⚙️ Prerequisites

Before running, install these:

| Tool | Version | Download |
|------|---------|---------|
| Node.js | v18+ | https://nodejs.org |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |
| npm | v9+ | Comes with Node.js |

---

## 🏃 Quick Start (3 Steps)

### Step 1: Install MongoDB & Start It

**Windows:**
```
# Download MongoDB Community from https://www.mongodb.com/try/download/community
# Install, then run:
mongod --dbpath C:\data\db
```

**Mac (with Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Linux:**
```bash
sudo apt install mongodb
sudo systemctl start mongodb
```

---

### Step 2: Run Setup Script

**Mac/Linux:**
```bash
cd crm
chmod +x setup.sh
bash setup.sh
```

**Windows:**
```
Double-click setup.bat
```

Or manually:
```bash
# Backend
cd crm/backend
npm install
cp .env.example .env     # Windows: copy .env.example .env

# Frontend
cd ../frontend
npm install
```

---

### Step 3: Start the App

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd crm/backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd crm/frontend
npm start
# Opens http://localhost:3000
```

Then visit **http://localhost:3000** 🎉

---

## 🔧 Environment Variables

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/crm_db
JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

> **Security:** Change `JWT_SECRET` to something random before deploying!

---

## 🌟 Features

### ✅ Authentication
- Register / Login / Logout
- JWT-based auth (7-day tokens)
- Role-based (admin / user)
- Change password

### 👤 Customer Management
- Add, edit, delete customers
- Fields: name, email, phone, company, address, website, tags, status
- Search by name/email/company
- Filter by status (active/inactive/prospect)
- Pagination
- Customer detail page

### 🎯 Lead Management
- Full CRUD for leads
- Lead statuses: New → Contacted → Interested → Proposal → Closed Won / Lost
- Deal value tracking (₹)
- Priority levels (Low/Medium/High)
- Lead source tracking
- Follow-up date scheduling

### 📊 Dashboard
- Total customers & new this month
- Revenue won & win rate
- Pie chart: leads by status
- Recent activity feed
- Upcoming follow-up reminders
- Overdue follow-ups alert

### 🗂️ Pipeline (Kanban Board)
- Drag-and-drop cards between stages
- Real-time status updates
- Value totals per column
- Visual pipeline view

### 📝 Activity & Notes
- Multiple note types: call, email, meeting, note, task
- Per-customer timeline
- Timestamped by user

### 🔔 Follow-ups & Reminders
- Add follow-up tasks with due dates
- Priority levels
- Overdue alerts (highlighted in red)
- Mark as complete

### 🔍 Search & Filter
- Global customer search
- Lead status filtering
- Pagination

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| PUT | /api/auth/change-password | Change password |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/customers | List (search, filter, paginate) |
| GET | /api/customers/:id | Get single |
| POST | /api/customers | Create |
| PUT | /api/customers/:id | Update |
| DELETE | /api/customers/:id | Delete |

### Leads
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/leads | List with filters |
| GET | /api/leads/kanban | Grouped by status |
| GET | /api/leads/:id | Get single |
| POST | /api/leads | Create |
| PUT | /api/leads/:id | Update (including drag-drop) |
| DELETE | /api/leads/:id | Delete |

### Notes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notes/customer/:id | Customer's notes |
| POST | /api/notes | Create note |
| DELETE | /api/notes/:id | Delete note |

### Follow-ups
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/followups | List (filter by completed) |
| POST | /api/followups | Create |
| PUT | /api/followups/:id/complete | Mark done |
| DELETE | /api/followups/:id | Delete |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard | All stats |

---

## 🎨 Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Frontend | React 18 |
| Routing | React Router v6 |
| HTTP | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Toasts | React Hot Toast |
| Dates | date-fns |
| Fonts | Syne + DM Sans |

---

## 🔐 Security Notes

- All API routes are protected by JWT middleware
- Passwords are hashed with bcrypt (12 rounds)
- CORS configured for localhost:3000 only
- Input validation via Mongoose schemas

---

## 🚀 Deploying to Production

### Backend (Railway / Render / VPS)
1. Push code to GitHub
2. Set environment variables (MONGO_URI, JWT_SECRET, NODE_ENV=production)
3. Deploy backend folder

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL` in build settings
2. Deploy frontend folder
3. Update CORS in backend `server.js` to your production domain

### MongoDB Atlas (Cloud DB)
1. Create free cluster at https://cloud.mongodb.com
2. Get connection string
3. Replace `MONGO_URI` in your env

---

## 🐛 Troubleshooting

**"MongoDB connection error"**
→ Make sure MongoDB is running: `mongod` or `brew services start mongodb-community`

**"Port 3000 already in use"**
→ Kill process: `npx kill-port 3000`

**"Module not found"**
→ Run `npm install` in both `/backend` and `/frontend`

**CORS errors**
→ Make sure backend runs on port 5000 and frontend on 3000

---

## 📞 Support

Built with ❤️ using Node.js + React + MongoDB.
For issues, check the console logs in both terminals.
