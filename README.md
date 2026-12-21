# Rental Scout Full-Stack v1

Rental Scout is a small full-stack rental browsing application. Users can browse rental listings, create accounts, log in, save favorites, and view their saved listings on a protected dashboard. Administrators can manage rental listings.

## Features

- Browse rental listings
- View individual listing details
- User signup and login
- JWT authentication
- Protected user dashboard
- Save user-specific favorites
- Admin-protected listing operations
- Loading, error, and success states
- Responsive layout

## Technology Stack

### Frontend

- React
- React Router
- Vite
- CSS

### Backend

- Node.js
- Express.js
- PostgreSQL
- bcryptjs
- JSON Web Token

## Project Structure

```text
backend/
  db/
    schema.sql
    seed.sql
  src/
    middleware/
    routes/
    db.js
    server.js

frontend/
  src/
    components/
    config/
    context/
    hooks/
    pages/

    ```

## Database Setup

> Run these commands only when setting up a fresh database. Run `seed.sql` only once to avoid duplicate sample listings.

Create a PostgreSQL database named `rental_scout`.

Run the schema:

```powershell
psql -p 5433 -U postgres -d rental_scout -f backend/db/schema.sql
```

Add sample listings once:

```powershell
psql -p 5433 -U postgres -d rental_scout -f backend/db/seed.sql
```

## Backend Setup

```powershell
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=rental_scout
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Start the backend:

```powershell
npm run dev
```

The API runs at `http://localhost:5000`.

## Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

An optional `frontend/.env` can contain:

```env
VITE_API_URL=http://localhost:5000/api
```

## Main API Routes

| Method | Route | Access |
|---|---|---|
| GET | `/api/listings` | Public |
| GET | `/api/listings/:id` | Public |
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged-in user |
| GET | `/api/favorites` | Logged-in user |
| POST | `/api/favorites` | Logged-in user |
| DELETE | `/api/favorites/:listingId` | Logged-in user |
| POST | `/api/listings` | Administrator |
| PUT | `/api/listings/:id` | Administrator |
| DELETE | `/api/listings/:id` | Administrator |

## Authentication Flow

1. The user submits an email and password.
2. Express verifies the password using bcrypt.
3. The backend returns a JWT after successful login.
4. React stores the token in local storage.
5. React sends the token in the Authorization header.
6. Authentication middleware verifies the token.
7. Protected routes use the current user’s database ID.

## Testing

Frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

Backend API routes were tested using PowerShell `Invoke-RestMethod`.

## Security Notes

- Passwords are stored as bcrypt hashes.
- JWTs expire after the configured duration.
- Favorite routes require authentication.
- Listing write operations require administrator access.
- Real passwords and JWT secrets must not be committed.