# FixNest – Smart Home Service Booking Platform

A full-stack MERN application connecting customers with verified home service
providers (electricians, plumbers, carpenters, AC technicians, cleaners, painters).

## Tech Stack
- **Frontend:** React 19, React Router, Context API, Axios, Vite
- **Backend:** Node.js, Express.js, JWT, bcrypt
- **Database:** MongoDB + Mongoose

## Features
- JWT authentication with role-based authorization (Customer / Provider / Admin)
- Service search & filtering by category, price, rating
- Provider profiles with bio, skills, availability, ratings
- Date/time-based booking with status flow: `Pending → Accepted → In Progress → Completed`
- Customers can cancel; providers accept/reject/progress bookings
- Ratings & reviews (only for completed bookings, one per booking)
- Dedicated dashboards for Customers, Providers, and Admins
- Admin panel: manage users (activate/deactivate/verify), services (CRUD), and oversee all bookings
- Centralized error handling, input validation, rate limiting, helmet security headers

## Project Structure
```
FixNest/
├── package.json          # root scripts to run client+server together
├── render.yaml            # Render.com deployment config
├── server/                 # Express REST API
│   ├── config/db.js         # MongoDB connection
│   ├── controllers/         # auth, user, service, booking, review, admin
│   ├── middleware/           # authMiddleware (JWT + roles), errorMiddleware
│   ├── models/                # User, Service, Booking, Review (Mongoose schemas)
│   ├── routes/                 # authRoutes, userRoutes, serviceRoutes, bookingRoutes, reviewRoutes, adminRoutes
│   ├── utils/                   # generateToken.js, seed.js
│   ├── .env.example
│   └── server.js
└── client/                 # React (Vite) frontend
    ├── src/
    │   ├── api/               # axios instance + endpoint functions
    │   ├── components/        # Navbar, Footer, cards, modals, etc. (reusable)
    │   ├── context/           # AuthContext (global auth state)
    │   ├── pages/
    │   │   ├── auth/            # Login, Register
    │   │   ├── customer/        # CustomerDashboard
    │   │   ├── provider/        # ProviderDashboard, ProviderProfileEdit
    │   │   └── admin/           # AdminDashboard, AdminUsers, AdminServices, AdminBookings
    │   ├── styles/index.css   # global responsive stylesheet
    │   ├── App.jsx             # routes
    │   └── main.jsx
    ├── .env.example
    └── vercel.json
```

## Local Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Install everything
```bash
npm run install:all
```
(installs both `server/` and `client/` dependencies)

### 3. Configure environment variables

**server/.env** (copy from `server/.env.example`):
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/fixnest
JWT_SECRET=replace_this_with_a_long_random_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

**client/.env** (copy from `client/.env.example`):
```
VITE_API_URL=http://localhost:5000/api
```

### 4. Seed the database (optional but recommended)
Creates an admin account (`admin@fixnest.com` / `admin123`) and a starter catalog of 12 services.
```bash
npm run seed
```

### 5. Run the app
```bash
npm run dev
```
This starts:
- Backend API at `http://localhost:5000`
- Frontend at `http://localhost:5173`

Or run them separately:
```bash
npm run server   # backend only
npm run client   # frontend only
```

## Testing the Flow
1. Go to `http://localhost:5173/register`, sign up as a **Provider** (pick a category).
2. Log in as **admin** (`admin@fixnest.com` / `admin123`) → Admin Dashboard → Users → **Verify** the new provider.
3. As the provider, go to **Edit Profile** and add a bio, skills, and availability.
4. Register a second account as a **Customer**.
5. As the customer, browse **Find a Pro**, open the provider's profile, and book a service.
6. As the provider, go to your dashboard and **Accept** → **Start Job** → **Mark Completed**.
7. As the customer, leave a **review** on the completed booking.
8. Check the **Admin Dashboard** to see updated stats.

## API Overview
| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Private |
| GET | `/api/users/providers` | Public (search/filter) |
| GET | `/api/users/providers/:id` | Public |
| PUT | `/api/users/profile` | Private |
| GET/POST/PUT/DELETE | `/api/services` | Public read / Admin write |
| POST | `/api/bookings` | Private/Customer |
| GET | `/api/bookings/my` | Private |
| PUT | `/api/bookings/:id/status` | Private |
| POST | `/api/reviews` | Private/Customer |
| GET | `/api/reviews/provider/:providerId` | Public |
| GET | `/api/admin/dashboard` | Private/Admin |
| GET/PUT/DELETE | `/api/admin/users` | Private/Admin |
| GET | `/api/admin/bookings` | Private/Admin |

## Deployment

**Backend** — deploy `server/` to [Render](https://render.com), [Railway](https://railway.app), or similar. A `render.yaml` is included as a starting point (edit env vars there or in the dashboard). Set `MONGO_URI` to an Atlas connection string and `CLIENT_URL` to your deployed frontend URL.

**Frontend** — deploy `client/` to [Vercel](https://vercel.com), [Netlify](https://netlify.com), or Render static hosting. Set `VITE_API_URL` to your deployed backend's `/api` URL. A `vercel.json` rewrite rule is included for client-side routing.

**Database** — use [MongoDB Atlas](https://www.mongodb.com/atlas) free tier for production.

## License
MIT
