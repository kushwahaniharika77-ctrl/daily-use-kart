# DailyUseKart

DailyUseKart is a full-stack daily-use grocery/e-commerce application with a React + Vite frontend and an Express + MySQL backend.

## Project structure

- `frontend/` - React/Vite client
- `backend/` - Express API and MySQL data layer

## Requirements

- Node.js 18+
- MySQL

## Run locally

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Fill in the database values and `JWT_SECRET` in `backend/.env` before starting the server.

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses the backend API at `http://localhost:5000/api`.

## Deployment

Deploy the backend and MySQL database on Railway, then deploy the frontend on Vercel.

For the frontend deployment, set `VITE_API_URL` to the deployed backend URL without `/api`, for example `https://your-backend.up.railway.app`.

For the backend deployment, set `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, and `JWT_SECRET` as service environment variables.

## Security

Never commit `.env` files, passwords, JWT secrets, or database credentials. Use `backend/.env.example` as the configuration template.
