# LG-6 Laundry Service Management System

A recreated, runnable full-stack college project inspired by the publicly accessible LG-6 Laundry Service website. This is newly written source code, not the original private source code of the deployed website.

## Features
- Responsive laundry service landing page
- Customer registration and login (JWT)
- Laundry service catalogue
- Place laundry orders with pickup date, address and notes
- Customer order history and status tracking
- Admin dashboard to view orders and update their status
- JSON-file persistence, so MongoDB is not required for the demo
- Demo payment status (no real payment gateway or money movement)

## Requirements
- Node.js 18+
- npm

## Run the project

### 1. Start the backend
```bash
cd backend
npm install
cp .env.example .env
# Replace JWT_SECRET in .env with a long random value.
npm run dev
```
Backend runs at http://localhost:5000

### 2. Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Demo accounts
Register an account from the website to test customer features. No administrator credentials are included in the public repository. To test the admin dashboard locally, change a registered user's role to `admin` in `backend/data/db.json`; this local database file is excluded from Git.

## Project structure
```text
LG6-Laundry-Service/
├── backend/
│   ├── data/db.json
│   ├── src/
│   │   ├── middleware/auth.js
│   │   ├── routes/auth.js
│   │   ├── routes/orders.js
│   │   ├── routes/services.js
│   │   ├── utils/store.js
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/Navbar.jsx
│       ├── lib/api.js
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
└── README.md
```

## Important
This project uses a local JSON file for simple demonstration and learning. For production deployment, use MongoDB/PostgreSQL, HTTPS, secure cookie-based sessions, input validation, rate limiting, real payment-provider integration, email/SMS notifications, and role-based access controls. The included payment flow is only a demo marker.
