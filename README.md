# Smart Doctor Appointment Scheduler (Minimal MERN)

This repository contains a minimal MERN (MongoDB, Express, React, Node) skeleton for a Smart Doctor Appointment Scheduler.

Structure

- backend/: Node + Express API with Mongoose models
- frontend/: React app (create-react-app style package.json)

Quick start

1. Backend

```bash
cd backend
npm install
# set MONGO_URI in a .env file if you don't want to use the default local mongo
npm run dev   # requires nodemon (dev) or `npm start` to run once
```

Default server: http://localhost:5000
API base: /api/appointments

2. Frontend

```bash
cd frontend
npm install
npm start
```

The frontend expects the backend to be reachable at the same host (development proxy) or you can configure a proxy in package.json or use absolute URLs.

What is included

- Basic Express server in `backend/server.js`
- Mongoose `Appointment` model in `backend/models/Appointment.js`
- Simple CRUD routes in `backend/routes/appointments.js`
- Minimal React app under `frontend/` that fetches `/api/appointments`

No extra features were added — this is a minimal starting point.

Next steps (suggested)

- Add environment-specific config and a proper frontend dev proxy
- Add validation and overlapping-appointment checks
- Add authentication/authorization
- Add UI to create/delete appointments

Enjoy!
