# Todo App - Mini Technical Test

## How to Run

### Backend

- cd backend
- npm install
- Set up PostgreSQL DB and update .env
- npm run start:dev (runs on http://localhost:3000)

### Frontend

- cd frontend
- npm install
- npm run dev (runs on http://localhost:5173)

## Node Version

- Node.js 25.4.0

## Technical Decisions

1. Used TypeORM for ORM with PostgreSQL for simplicity and auto-sync in dev.
2. React Query for state management and caching to handle loading/error states efficiently.
3. Vite for frontend bundler due to its speed over CRA.
