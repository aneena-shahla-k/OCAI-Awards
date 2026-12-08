# OCAI Awards — Nomination & Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for managing award categories, customer nominations, and administrative jury workflows.

## Features

### Customer Application
- **Landing Page**: Hero showcase, OCAI Awards overview, live active award categories, 3-step nomination guide, and responsive navigation.
- **Authentication**: Secure customer registration and login with `bcryptjs` password hashing, JWT tokens, and duplicate email protection. Public registration strictly enforces the `customer` role.
- **Customer Dashboard**: Live statistics (total, pending, accepted, rejected nominations), remaining nomination quota indicator (max 2), and recent submissions.
- **Award Listing**: Dynamic awards from MongoDB with search, category filtering, active/inactive status handling, and eligibility details.
- **Nomination Form**: Supports `Self` and `Someone Else` nominations, conditional parent/guardian fields for nominees aged 8–17, client + server validation, and instant unique Nomination ID confirmation (`OCAI-YYYY-XXXXXX`).
- **My Nominations**: View personal nomination history, status badges, and admin remarks.

### Admin Application
- **Role-Based Protected Portal**: Accessible only to authenticated `admin` users.
- **Admin Dashboard**: Live MongoDB statistics (registered users, total/pending/accepted/rejected nominations, active awards), category distribution chart, and recent submissions.
- **Award Management**: Create, edit, and activate/deactivate award categories with age eligibility bounds.
- **Nomination Management**: Search, filter by status/award, inspect full nominee & guardian details, and Accept/Reject nominations with admin remarks.
- **User Management**: Search registered users and inspect each user's associated nominations.

### Backend Business Rules
1. **Nomination Limit**: Maximum of 2 nominations per registered user.
2. **Duplicate Prevention**: Prevents duplicate nominations by the same user for the same nominee and award category.
3. **Guardian Validation**: Mandatory parent/legal guardian name and contact for nominees aged 8–17.
4. **Unique Nomination ID**: Atomic sequential ID generation (`OCAI-2026-000001`).
5. **Award Eligibility**: Validates nominee age against the award's `minimumAge` and `maximumAge`.
6. **Inactive Awards**: Blocks nominations for inactive awards.
7. **Security**: Helmet, CORS, rate-limiting on auth routes, centralized error handling, and password exclusion from API responses.

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router DOM, Axios, Tailwind CSS, Lucide Icons, React Hot Toast
- **Backend**: Node.js, Express.js, Express Validator, Helmet, Morgan, Express Rate Limit
- **Database**: MongoDB, Mongoose
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing**: Jest, Supertest

---

## Project Structure

```text
OCAI-AWARDS/
├── client/                         # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/             # Navbar, Footer, AdminLayout, ProtectedRoute, UI helpers
│   │   ├── context/                # AuthContext
│   │   ├── pages/                  # Customer & Public pages
│   │   │   └── admin/              # Admin Dashboard, Awards, Nominations, Users
│   │   ├── services/               # Axios API client & error helper
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/                         # Node.js + Express + Mongoose backend
│   ├── src/
│   │   ├── config/                 # MongoDB connection
│   │   ├── controllers/            # Auth, Award, Nomination, Admin controllers
│   │   ├── middleware/             # Auth, role authorization, validation, error handlers
│   │   ├── models/                 # User, Award, Nomination, Counter schemas
│   │   ├── routes/                 # Express routers
│   │   ├── seed/                   # Admin & sample awards seed script
│   │   ├── utils/                  # AppError, asyncHandler, JWT, ID generator
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                      # Jest & Supertest integration tests
│   ├── .env.example
│   └── package.json
├── OCAI-Awards.postman_collection.json
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` if needed:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ocai_awards
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=OCAI Super Admin
ADMIN_EMAIL=admin@ocaiawards.com
ADMIN_PASSWORD=Admin@OCAI2026!
```

### 3. Seed Admin & Sample Awards
```bash
cd server
npm run seed
```
This creates the initial admin user from your `.env` variables and seeds 6 sample award categories.

### 4. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
```
Ensure `client/.env` points to your backend API:
```env
VITE_API_URL=http://localhost:5001/api
```

---

## Running the Application

Start the backend server (from `server/`):
```bash
npm run dev
```

Start the frontend dev server (from `client/`):
```bash
npm run dev
```

- **Frontend URL**: `http://localhost:5173`
- **Backend API URL**: `http://localhost:5001/api`

---

## Running Automated Tests

From the `server/` directory:
```bash
npm test
```
Runs the Jest & Supertest suite against `ocai_awards_test` covering authentication, authorization, business rules, and admin workflows.

---

## Sample Login Instructions

- **Admin Portal**:
  - Navigate to `http://localhost:5173/login`
  - Email: `admin@ocaiawards.com` (or your configured `ADMIN_EMAIL`)
  - Password: `Admin@OCAI2026!` (or your configured `ADMIN_PASSWORD`)
- **Customer Portal**:
  - Register a new account at `http://localhost:5173/register` and sign in.

---

## API Documentation

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Protected | Get current authenticated user |

### Awards & Nominations
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/awards` | Public | List awards (supports `search`, `category`, `isActive`, `page`, `limit`) |
| `POST` | `/api/nominations` | Customer/Admin | Submit a new nomination |
| `GET` | `/api/nominations/me` | Customer/Admin | Get current user's nominations and summary |

### Admin Endpoints (JWT + `admin` role required)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Live dashboard statistics & category breakdown |
| `GET` | `/api/admin/awards` | List all awards |
| `POST` | `/api/admin/awards` | Create a new award |
| `PUT` | `/api/admin/awards/:id` | Update an award |
| `PATCH` | `/api/admin/awards/:id/status` | Activate or deactivate an award |
| `GET` | `/api/admin/nominations` | Search and filter all nominations |
| `PATCH` | `/api/admin/nominations/:id/status` | Update nomination status (`Pending`/`Accepted`/`Rejected`) and remarks |
| `GET` | `/api/admin/users` | Search and list registered users |
| `GET` | `/api/admin/users/:id` | View user details and associated nominations |

Import `OCAI-Awards.postman_collection.json` into Postman to test all endpoints directly.
