# EventHive — Event & Ticket Booking Platform API

A modular, layered REST API built with **Node.js**, **TypeScript (strict mode)**, **Express 5.x**, and **PostgreSQL (`pg.Pool` with parameterized raw SQL)** for managing community events, ticket reservations with real-time seat inventory, and role-based access control (`attendee` / `organizer`).

## Live Deployment & Interview Video

- **Live API URL:** `https://b8-a2-event-hive.vercel.app/`
- **Technical Interview Video:** `https://drive.google.com/drive/folders/1uWvS6pHk_qVuXSh3q1ujVx--vTKn3oJB?usp=drive_link`

## Tech Stack

- **Runtime:** Node.js (LTS)
- **Language:** TypeScript (`strict: true`, ESM + `tsup`)
- **Framework:** Express 5.x
- **Database:** PostgreSQL using native `pg` (`Pool`) driver (no ORM, 100% parameterized SQL)
- **Auth & Validation:** `bcryptjs`, `jsonwebtoken`, `zod`
- **Architecture:** Modular layered architecture (`routes` -> `controller` -> `service` -> `repository`)

## Project Structure

```text
├── README.md
├── schema.sql
├── tsup.config.ts
├── vercel.json
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   ├── index.ts
    │   └── initDb.ts
    ├── middlewares/
    │   ├── auth.middleware.ts
    │   ├── globalErrorHandler.ts
    │   └── validateRequest.ts
    ├── types/
    │   └── express.d.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── jwtHelpers.ts
    │   ├── parseId.ts
    │   └── passwordHelpers.ts
    └── modules/
        ├── auth/
        ├── events/
        └── bookings/
```

## Setup Instructions

1. **Clone the repository and install dependencies**
   ```bash
   git clone <your-repo-url>
   cd B8A2-EventHive
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL=postgresql://username:password@host:5432/eventhive?sslmode=require
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   ```

3. **Initialize database tables**
   Run `schema.sql` against your PostgreSQL database (NeonDB / Supabase / Aiven).

4. **Run the server**
   ```bash
   npm run dev        # Development server with tsx watch
   npm run typecheck  # Strict TypeScript check
   npm run build      # Bundle with tsup into dist/server.js
   npm start          # Run production build
   ```

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new `attendee` (default) or `organizer` |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive JWT token + user details |
| `POST` | `/api/v1/events` | Organizer | Create an event (`available_seats = total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events (supports optional `?search=`) |
| `GET` | `/api/v1/events/:id` | Public | Get single event with nested `organizer` object |
| `PATCH` | `/api/v1/events/:id` | Owner Organizer | Partially update event with dynamic seat recalculation |
| `DELETE` | `/api/v1/events/:id` | Owner Organizer | Delete event (blocked with `400` if confirmed bookings exist) |
| `POST` | `/api/v1/bookings` | Authenticated | Book event tickets atomically (blocks own/past events) |
| `GET` | `/api/v1/bookings` | Authenticated | View logged-in user's bookings with nested `event` |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking and restore seats atomically |
