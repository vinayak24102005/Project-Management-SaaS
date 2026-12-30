# ProjectFlow

A project management web app for teams. Create workspaces, add members, plan projects and track tasks from **To do** to **Done**.

## Features

- Register, log in and update your profile
- Workspaces with **owner**, **admin** and **member** roles
- Projects with status, start date and due date
- Task board with four stages, priority, assignee and due date
- Comments on tasks
- Dashboard with completion, overdue tasks, project progress and recent activity
- Notifications for invites, task assignments and comments
- Works on desktop and mobile

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend | Node.js, Express 5, MongoDB with Mongoose |
| Security | JWT in HTTP-only cookies, refresh tokens, bcrypt, rate limiting |

## Folder structure

```text
backend/
  config/        database connection
  controllers/   request logic
  middleware/    login and permission checks
  models/        Mongoose schemas
  routes/        API routes
  server.js      entry point
frontend/
  src/
    api/         Axios calls
    components/  reusable UI
    context/     auth and toast state
    pages/       one file per screen
```

## Getting started

You need Node.js 20.19 or newer (or 22.12 or newer) and a MongoDB database (local or Atlas).

### 1. Clone

```bash
git clone https://github.com/vinayak24102005/Project-Management-SaaS.git
cd Project-Management-SaaS
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env    # then fill in the values
npm run dev             # http://localhost:5000
```

| Variable | Meaning | Example |
| --- | --- | --- |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/projectflow` |
| `JWT_SECRET` | Secret for access tokens | a long random string |
| `JWT_EXPIRES_IN` | Access token lifetime | `1d` |
| `REFRESH_TOKEN_JWT_SECRET` | Secret for refresh tokens | a different long random string |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime | `7d` |
| `CLIENT_URL` | Frontend address allowed by CORS | `http://localhost:5173` |

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```

The API address is set in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Roles

| Action | Owner | Admin | Member |
| --- | :-: | :-: | :-: |
| Delete workspace | Yes | No | No |
| Edit workspace | Yes | Yes | No |
| Add members | Yes | Yes (members only) | No |
| Change roles | Yes | No | No |
| Create, edit, archive projects | Yes | Yes | No |
| Create tasks and comment | Yes | Yes | Yes |
| Edit a task | Any | Any | Own or assigned |
| Delete or reassign a task | Any | Any | Own only |

## API

All routes start with `/api`. The full list of endpoints is in [backend/README.md](backend/README.md).

## Notes

- The server limits each IP to 100 requests, and 20 auth requests, every 15 minutes. Raise the limits in `backend/server.js` if you hit them while developing.
- There are no automated tests yet.

## Author

[vinayak24102005](https://github.com/vinayak24102005)
