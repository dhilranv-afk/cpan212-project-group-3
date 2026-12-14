# CPAN212 Project Group 3 - Reading Goal Tracker App (PageTurner) using Open Library API

## M6: Production Deployment

### Live Application

- **Frontend:** https://cpan212-project-group-3.vercel.app
- **Backend API:** https://pageturner-api-p0pn.onrender.com
- **Frontend hosting:** Vercel
- **Backend hosting:** Render
- **Database:** MongoDB Atlas

### Production Architecture

PageTurner uses a separately deployed Next.js frontend and Express backend.

1. The Next.js frontend is deployed on Vercel.
2. The Express API is deployed on Render.
3. MongoDB Atlas provides persistent database storage.
4. The frontend communicates with the backend through the `API_URL` environment variable and the Next.js API rewrite.
5. The Express API communicates with Open Library for external book search.

### Production Environment Variables

Configure these variables in the respective hosting platforms. Do not commit credentials or secret values.

**Render API environment:**

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string, including the `pageturner` database |
| `SESSION_SECRET` | Secret used to sign session cookies |
| `CONTACT_EMAIL` | Contact email included in Open Library requests |
| `NODE_ENV` | Set to `production` |

**Vercel frontend environment:**

| Variable | Purpose |
|---|---|
| `API_URL` | Set to `https://pageturner-api-p0pn.onrender.com` |

### Deployment Configuration

**Render**
- Root directory: `api`
- Build command: `npm install`
- Start command: `npm start`
- Node.js: 24.x

**Vercel**
- Root directory: `web`
- Framework preset: Next.js
- Build command: `npm run build`
- Install command: `npm install`
- Production branch: `vercel-deploy`
- Node.js: 24.x

### Production Verification

The deployed application was tested for:
- Homepage access and frontend deployment
- User login and logout
- Authenticated goal operations
- Entry creation
- Goal filtering, sorting, and pagination
- External Open Library book search
- Mobile responsiveness
- Frontend-to-backend connectivity

## Running the project

PageTurner has two apps, and both must be running at the same time in two terminals

### 1. API (Express, port 4000)

```bash
cd api
npm install
cp .env.example .env
npm run dev
```

### 2. Web (Next.js, port 3000)

```bash
cd web
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000. The web app will show an error if the API isn't running.

### Environment variables

| App | File | Variable | Example | Purpose |
| --- | --- | --- | --- | --- |
| api | `api/.env` | `PORT` | `4000` | Port the Express API listens on |
| api | `api/.env` |  `CONTACT_EMAIL` | `user@example.com` | Sent to Open Library in the User-Agent header |
| web | `web/.env.local` | `API_URL` | `http://localhost:4000` | Where Next.js finds the Express API (used by server components and by `/api` rewrite) |

### Pages

| Page | URL |
| --- | --- |
| Goals list | `/goals` |
| Goal detail | `/goals/:id` |
| Create goal | `/goals/new` |
| Edit goal | `/goals/:id/edit` |
| Book search | `/books` |

### How the frontend gets its data

The Next.js app only talks to the Express API. Server components fetch with `process.env.API_URL`. Code in the browser calls `/api/...`, and `next.config.mjs` rewrites those requests to the Express API. Only Express calls the external API (Open Library)

### Shared state

React Context (`NotificationContext`) holds notification messages. The create and edit forms set them and a banner in the root layout shows them

## 3. MongoDB 

### Setup 

1. Create a MongoDB Atlas cluser and a database user, allow your current ip address in network access
2. In 'api/', copy `.env.example` to `.env` and set `MONGODB_URI` to your connection string with the database name at the end 
(`.../pageturner`). For example, MONGODB_URI=mongodb+srv://'username':'password'@cpan212.fxqfwif.mongodb.net/pageturner
3. Run `npm install` and `npm run dev` in `api/`. the API exits with a message if `MONGODB_URI` is missing

| Variable | Where | Purpose |
| `MONGODB_URI` | `api/.env` | MongoDB Atlas connection string |
| `API_URL` | `web/.env.local` | Where the Next.js app finds the API (`http://localhost:4000`) |

### Seed data

```bash
cd api
npm run seed
```

Deletes every goal and entry, then recreates 30 goals and 24 entries (for the first 12 goals). No API route creates or deletes seed data

### `GET /api/goals` query parameters

| Param | Values | Default | Notes |
|---|---|---|---|
| `goalType` | `books` or `pages` | none | exact-match filter |
| `year` | whole number | none | exact-match filter |
| `q` | text, up to 100 characters | none | case-insensitive title search (input is escaped) |
| `sort` | `title`, `year`, `goalAmount`, `createdAt` | `createdAt` | prefix with `-` for descending |
| `page` | whole number, 1 or more | `1` | |
| `limit` | whole number, 1 to 50 | `10` | maximum is 50 |


Response: `{ "items": [...], "total": 30, "page": 1, "limit": 10, "pages": 3 }`
Invalid values (like `sort=password` or `limit=500`) return `400` with error details

Example: `GET /api/goals?goalType=books&year=2026&sort=-title&page=2&limit=5`

### Related data and errors

- Each entry belongs to a goal (`Entry.goal` references `Goal`). `GET /api/entries/:id` and `GET /api/entries` use `populate` to return the goal's title, type and year
- Mongoose validation errors return `400` as `{ "error": { "message", "details": [{ "field", "message" }] } }`. A badly formed or unknown id returns `404`
- The goals page (`/goals`) keeps its filters, sort and page in the URL, for example: `/goals?goalType=books&sort=-year&page=2`

### AI Use: 

Throughout the project, Claude was used to understand ideas/concepts, helped to provide assistance with structuring, and some troubleshooting such as helping find typos (had a particularly annoying time with a typo in the CastError check)

## M5: Authentication and security

PageTurner uses session-based authentication.

### Authentication endpoints

| Method | Endpoint | Purpose | Expected response |
|---|---|---|---|
| POST | `/api/auth/register` | Register an account | `201` |
| POST | `/api/auth/login` | Log in | `200` |
| POST | `/api/auth/logout` | Log out | `200` |
| GET | `/api/auth/me` | Get the current authenticated user | `200` |

Registration and login accept JSON containing `email` and `password`.
Passwords must be between 8 and 128 characters and are hashed using bcryptjs.

### Sessions

The API uses express-session with connect-mongo to store sessions in MongoDB.
The session cookie is named `pageturner.sid` and uses HttpOnly and SameSite=Lax.
In production, the Secure cookie option is enabled.

Configure SESSION_SECRET in api/.env. Never commit .env files or share secrets.

### Resource ownership and protected routes

- Every goal belongs to a registered user through Goal.user.
- Entries belong to goals through Entry.goal; access is authorized through the owning goal.
- Goal and entry routes require authentication.
- Users can only list and modify their own resources.
- Accessing another user's resource returns 403 Forbidden.
- Unauthenticated requests return 401 Unauthorized.

### Additional security

- Helmet sets HTTP security headers.
- Registration and login are rate-limited to 10 attempts per 15 minutes.
- Request bodies are limited to 100 KB.
- Authentication uses server-side sessions.

### Legacy M4 data migration

The one-time migration script is api/scripts/migrateLegacyGoals.js.
It supports a dry-run mode and requires an explicitly designated registered
account before assigning ownership to existing M4 goals.

Review the dry-run output and confirm the intended account before applying
the migration.

After migration, existing M4 goals and entries are preserved.
**Do not run npm run seed against this database**, because the seed script
deletes existing goals and entries before recreating seed data.

### Authentication testing

Use a cookie jar with curl to preserve the login session:

```bash
curl -i -c cookies.txt -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"student@example.com","password":"your-password"}'

curl -i -b cookies.txt http://localhost:4000/api/auth/me

curl -i -b cookies.txt -X POST http://localhost:4000/api/auth/logout
```

## M6: Production deployment screenshots

The following screenshots document the deployed PageTurner application and its
production functionality.

### Application screenshots

| Evidence | Screenshot |
|---|---|
| Homepage | ![Homepage](docs/m6/screenshots/01-homepage.png) |
| Login | ![Login](docs/m6/screenshots/02-login.png) |
| Registration | ![Registration](docs/m6/screenshots/03-registration.png) |
| Goals and filters | ![Goals and filters](docs/m6/screenshots/04-goals-filters.png) |
| Goal details and entries | ![Goal details](docs/m6/screenshots/05-goal-details.png) |
| Goal create/edit form | ![Goal form](docs/m6/screenshots/06-goal-form.png) |
| Open Library search | ![Books search](docs/m6/screenshots/07-books-search.png) |
| Mobile layout | ![Mobile layout](docs/m6/screenshots/08-mobile-layout.png) |
| Vercel production deployment | ![Vercel deployment](docs/m6/screenshots/09-vercel-deployment.png) |

All original PNG files are available in `docs/m6/screenshots/`.

## M6 Demo Account

Use the following credentials to test the deployed application.

- **Email:** pageturner.m6.test@gmail.com
- **Password:** PT-M6-Demo!2026#Secure

**Live Application:** https://cpan212-project-group-3.vercel.app

**Backend API:** https://pageturner-api-p0pn.onrender.com
