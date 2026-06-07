# User Management System

A full stack **User Management System** demonstrating CRUD operations across a React frontend, Flask API, and SQLite database.

## Project structure

```
UserManagementSystem/
├── frontend/          # React + Vite UI
├── backend/           # Flask REST API + SQLite
├── screenshots/       # Add home-page.png & database-view.png for submission
└── README.md
```

## Features

- **Create** — Add new user profiles (name, email, phone, role)
- **Read** — View all users in a searchable table; **View** opens a detail panel via `GET /api/users/:id`
- **Update** — Edit existing profiles
- **Delete** — Remove users with confirmation
- **Search** — Filter by name, email, phone, or role

## Tech stack

| Layer    | Technology        |
|----------|-------------------|
| Frontend | React 19, Vite 6  |
| Backend  | Flask 3, Python 3 |
| Database | SQLite            |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+

## Setup & run

### 1. Backend

```bash
cd UserManagementSystem/backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

API runs at **http://localhost:5000**

- Health check: `GET http://localhost:5000/api/health`
- Users API: `http://localhost:5000/api/users`

The SQLite database is created automatically at `backend/database/users.db` with three sample users on first run.

### 2. Frontend

Open a **second terminal**:

```bash
cd UserManagementSystem/frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

Vite proxies `/api` requests to the Flask server during development.

## API endpoints

| Method | Endpoint           | Description      |
|--------|--------------------|------------------|
| GET    | `/api/users`       | List all users   |
| GET    | `/api/users/:id`   | Get one user     |
| POST   | `/api/users`       | Create user      |
| PUT    | `/api/users/:id`   | Update user      |
| DELETE | `/api/users/:id`   | Delete user      |

### Example: create user

```json
POST /api/users
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "555-0199",
  "role": "User"
}
```

## Assets

Logo and favicon are `frontend/src/assets/logo.png` and `frontend/public/favicon.ico`. To regenerate them:

```bash
python scripts/generate_assets.py
```

## Screenshots

Place your submission screenshots in the `screenshots/` folder:

- `home-page.png` — UI with user list and form
- `database-view.png` — SQLite data (e.g. DB Browser for SQLite)

## Environment variables

Copy `backend/.env` and adjust if needed:

| Variable       | Default                  | Description        |
|----------------|--------------------------|--------------------|
| `SECRET_KEY`   | dev value                | App secret         |
| `CORS_ORIGINS` | `http://localhost:5173`  | Allowed frontend   |

## Troubleshooting

- **Cannot connect to API** — Ensure the backend is running on port 5000 before starting the frontend.
- **CORS errors** — Confirm `CORS_ORIGINS` in `.env` includes your frontend URL.
- **Email already exists** — Emails must be unique per user.

## Author

Saiket Systems — Task 4 / Task 6 Full Stack Application
