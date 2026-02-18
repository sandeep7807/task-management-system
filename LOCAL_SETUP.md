# Local Development Setup Guide

Use this guide to run the application locally without Docker for a faster development experience.

## Prerequisites

1.  **Node.js**: Ensure you have Node.js (v18 or v20 recommended) installed.
2.  **PostgreSQL**: You need a running PostgreSQL instance.
    - Install PostgreSQL for Windows from [postgresql.org](https://www.postgresql.org/download/windows/).

## 1. Configure Environment

Ensure your `.env` file in the root directory matches your local database settings.
The default configuration assumes:

```ini
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=task_management
JWT_SECRET=dev-secret-key-min-32-characters-long-for-jwt-signing
PORT=3000
FRONTEND_URL=http://localhost:4200
```

## 2. Install Dependencies

Install all project dependencies using npm:

```powershell
npm install
```

## 3. Database Setup

Once your PostgreSQL database is running, you need to seed it with initial data.

```powershell
# Run the seed script
npm run db:seed
```

## 4. Start the Application

You need to run the API and Dashboard in separate terminals.

**Terminal 1: Backend API**

```powershell
npm run api:dev
```

_Wait for it to say "Nest application successfully started"._

**Terminal 2: Frontend Dashboard**

```powershell
npm run dashboard:dev
```

_Wait for it to say "Application bundle generation complete"._

Access the application at: [http://localhost:4200](http://localhost:4200)
