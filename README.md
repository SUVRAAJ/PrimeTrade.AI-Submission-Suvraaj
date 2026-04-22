# Primetrade.ai — MERN Task Manager

Full-stack MERN application with JWT authentication, role-based access control,
Redis caching, and a clean React dashboard.

---

## Project Structure

```
mern-app/
├── backend/
│   ├── config/           # DB + Redis connections
│   ├── controllers/      # Business logic (auth, tasks)
│   ├── middleware/        # JWT auth, roles, caching, error handler
│   ├── models/           # Mongoose schemas (User, Task)
│   ├── routes/           # Express routers (/api/v1/...)
│   ├── utils/            # Token generation, error helpers
│   ├── validators/       # express-validator rules
│   └── server.js         # Entry point
└── frontend/
    ├── public/
    └── src/
        ├── api/          # Axios instance + interceptors
        ├── components/   # ProtectedRoute, TaskCard, TaskModal, Toast
        ├── context/      # AuthContext (user state, login/logout)
        └── pages/        # Login, Register, Dashboard
```

---

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (optional — app degrades gracefully without it)

---

## Backend Setup

```bash
cd backend
npm install

# Create your .env from the example
cp .env.example .env
```

Edit `.env`:

```
PORT=8080
NODE_ENV=development
JWT_EXPIRES_IN=7d
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
CACHE_TTL=300
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev     # development (nodemon)
npm start       # production
```

Backend runs at: http://localhost:8080

---

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:5173

The `"proxy": "http://localhost:8080"` in `package.json` forwards
all `/api` calls to the backend automatically in development.

---

## API Reference

### Auth  (`/api/v1/auth`)

| Method | Endpoint    | Body                        | Auth | Description     |
|--------|-------------|-----------------------------|------|-----------------|
| POST   | /register   | name, email, password       | No   | Create account  |
| POST   | /login      | email, password             | No   | Get JWT token   |
| GET    | /me         | —                           | Yes  | Current user    |

### Tasks  (`/api/v1/tasks`)

| Method | Endpoint        | Auth        | Description                  |
|--------|-----------------|-------------|------------------------------|
| GET    | /               | User        | List tasks (cached, paginated)|
| POST   | /               | User        | Create task                  |
| GET    | /:id            | User        | Get single task              |
| PUT    | /:id            | User        | Update task                  |
| DELETE | /:id            | User        | Delete task                  |
| GET    | /admin/all      | Admin only  | All tasks across all users   |

#### Query params for GET /tasks
- `status` — pending | in-progress | completed
- `priority` — low | medium | high
- `page` — page number (default 1)
- `limit` — items per page (default 20)

---

### ADMIN ROLE BASED ENTRY ID AND PASSWORD
- `Email`: admin@primetrade.ai
- `Password`: admin123
- `Rola`: admin

## Key Technical Decisions

| Concern            | Solution                                              |
|--------------------|-------------------------------------------------------|
| Password storage   | bcryptjs with salt rounds = 10                        |
| Auth               | JWT in Authorization header (Bearer token)            |
| Token storage      | localStorage (swap to httpOnly cookie for production) |
| Caching            | Redis on GET /tasks, invalidated on every write       |
| Error handling     | Centralised Express error middleware                  |
| Input validation   | express-validator on all write endpoints              |
| Role checking      | `authorize(...roles)` middleware composable per route |
| API versioning     | `/api/v1` prefix on all routes                        |

---

## Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use a strong, random `JWT_SECRET`
- [ ] Use MongoDB Atlas (or secured local instance)
- [ ] Use Redis Cloud or ElastiCache
- [ ] Serve frontend build via a CDN or nginx
- [ ] Set `CLIENT_URL` to your real frontend domain
- [ ] Add rate limiting (`express-rate-limit`) to auth endpoints
- [ ] Swap localStorage JWT to httpOnly cookies + CSRF protection
- [ ] Enable HTTPS

---

Built for **Primetrade.ai**
