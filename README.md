# My App

A full-stack web application with a React frontend and a Hono/tRPC backend, deployed on Netlify.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, React Router v7 |
| UI | Radix UI, Tailwind CSS 3, shadcn/ui components |
| Backend API | Hono, tRPC v11 |
| Database | MySQL via Drizzle ORM |
| Auth | Kimi OAuth + local auth (JWT/bcrypt) |
| Build | Vite 7 |
| Deployment | Netlify (static site + serverless functions) |

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```
APP_ID=           # Your Kimi app ID
APP_SECRET=       # Your Kimi app secret
DATABASE_URL=     # MySQL connection string (e.g. mysql://user:pass@host/db)
KIMI_AUTH_URL=    # Kimi OAuth base URL
KIMI_OPEN_URL=    # Kimi open API base URL
OWNER_UNION_ID=   # (optional) Union ID of the admin owner
```

## Running Locally

```bash
npm install
npm run dev
```

The dev server starts on http://localhost:3000.

## Database

Run migrations against your MySQL database:

```bash
npm run db:generate   # generate migration files from schema
npm run db:migrate    # apply migrations
```

## Deployment

This project is configured to deploy on Netlify:

- **Frontend**: built with `vite build` → served from `dist/`
- **API**: Hono app wrapped in a Netlify Function at `netlify/functions/api.ts`, handles all `/api/*` routes

Set the required environment variables in the Netlify dashboard before deploying.
