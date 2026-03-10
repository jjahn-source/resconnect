# 🏘️ ResConnect

**A comprehensive full-stack university housing management platform** built with React, Node.js/Express, and SQLite. ResConnect streamlines Resident Advisor workflows with tools for program planning, roommate agreements, facility bookings, evaluations, and more.

![Dashboard](https://img.shields.io/badge/Status-Active-brightgreen) ![React](https://img.shields.io/badge/React-18-blue) ![Node.js](https://img.shields.io/badge/Node.js-Express-green) ![SQLite](https://img.shields.io/badge/Database-SQLite-lightblue) ![JWT](https://img.shields.io/badge/Auth-JWT-orange)

## ✨ Features

- 🔐 **Secure Authentication** — JWT tokens + bcrypt password hashing
- 📊 **Dashboard** — Real-time stats, notifications, and upcoming events
- 📅 **Program Springboard** — Event proposals, budgeting, filterable data tables
- 🤝 **Roommate Agreements** — Neighborhood/community/hall hierarchy with status tracking
- 🎮 **Gaming Arena** — Facility booking with conflict detection
- 📝 **Evaluations** — Weekly reports, self-evaluations, supervisor check-ins
- 📋 **Selection** — Searchable resident directory with CRUD operations
- 🔄 **Room Reassignment** — Room swap management across halls
- 📊 **Surveys** — Create surveys with analytics dashboard

## 🏗️ Architecture

```
┌─────────────────────┐     ┌──────────────────────┐     ┌───────────┐
│   React Frontend    │────▶│  Express REST API     │────▶│  SQLite   │
│   (Vite + Router)   │◀────│  (JWT Auth Middleware) │◀────│  Database │
│   CSS Modules       │     │  bcrypt + CORS        │     │  9 Tables │
└─────────────────────┘     └──────────────────────┘     └───────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd resconnect

# Install all dependencies (root, server, client)
npm run install-all

# Seed the database with demo data
npm run seed

# Start both client & server
npm run dev
```

The app will be available at **http://localhost:5173**.

### Demo Credentials
| Username | Password | Role |
|----------|----------|------|
| `jjahn` | `password123` | Resident Advisor |
| `smorris` | `password123` | Resident Advisor |
| `admin` | `password123` | Administrator |

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 18, Vite, React Router | SPA with component-based architecture |
| **Styling** | CSS Modules | Scoped, maintainable stylesheets |
| **Backend** | Node.js, Express | RESTful API with middleware |
| **Database** | SQLite (better-sqlite3) | Persistent relational data storage |
| **Auth** | JWT, bcryptjs | Secure token-based authentication |
| **Dev Tools** | Concurrently | Parallel client/server development |

## 📁 Project Structure

```
resconnect/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Layout (Sidebar, Navbar)
│   │   ├── context/            # AuthContext (JWT state)
│   │   ├── pages/              # 8 feature pages
│   │   ├── services/           # API client layer
│   │   └── styles/             # CSS Modules
│   └── vite.config.js          # Proxy to backend
├── server/                     # Node.js + Express backend
│   ├── db/
│   │   ├── database.js         # SQLite schema (9 tables)
│   │   └── seed.js             # Demo data seeder
│   ├── middleware/auth.js      # JWT verification
│   ├── routes/                 # 8 API route modules
│   └── index.js                # Express entry point
├── package.json                # Root scripts
└── README.md
```

## 🔌 API Endpoints

| Endpoint | Methods | Auth | Description |
|----------|---------|------|-------------|
| `/api/auth/login` | POST | ❌ | JWT login |
| `/api/auth/register` | POST | ❌ | User registration |
| `/api/auth/me` | GET | ✅ | Get current user |
| `/api/dashboard` | GET | ✅ | Aggregate stats |
| `/api/programs` | GET, POST, PUT, DELETE | ✅ | Event management |
| `/api/agreements` | GET, POST, PUT, DELETE | ✅ | Roommate agreements |
| `/api/agreements/summary` | GET | ✅ | Hall-level status counts |
| `/api/residents` | GET, POST, PUT, DELETE | ✅ | Resident profiles |
| `/api/evaluations` | GET, POST, PUT | ✅ | Weekly reports & evals |
| `/api/bookings` | GET, POST, DELETE | ✅ | Facility bookings |
| `/api/surveys` | GET, POST, PUT | ✅ | Survey management |
| `/api/halls` | GET | ✅ | Hall/community data |

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.
