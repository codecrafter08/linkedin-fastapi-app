# LinkedIn FastAPI App

This is a full-stack application featuring a **FastAPI** backend and a **React** (Vite + Tailwind CSS) frontend, integrated with LinkedIn OAuth for authentication.

## Project Structure

- `backend/`: FastAPI application with LinkedIn authentication logic.
- `frontend/`: React application using Vite and Tailwind CSS.

## Prerequisites

- **Python** 3.8+
- **Node.js** 16+ and **npm**

## Setup Instructions

### 1. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Create a virtual environment:
```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Configure environment variables:
1. Copy `.env.sample` to `.env`:
   ```bash
   cp .env.sample .env
   # or on Windows
   copy .env.sample .env
   ```
2. Open `.env` and fill in your LinkedIn App credentials (`LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`).

Run the backend server:
```bash
uvicorn main:app --reload
```
The backend will run at `http://localhost:8000`.

### 2. Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Configure environment variables:
1. Copy `.env.sample` to `.env`:
   ```bash
   cp .env.sample .env
   # or on Windows
   copy .env.sample .env
   ```
2. Ensure `VITE_API_BASE_URL` points to your backend (default is `http://localhost:8000`).

Run the development server:
```bash
npm run dev
```
The frontend will run at `http://localhost:5174` (or similar, check the console output).

## Features

- **LinkedIn Login**: Users can sign in using their LinkedIn credentials.
- **FastAPI Backend**: Handles OAuth callback and session management.
- **React Frontend**: Clean UI with Tailwind CSS.

## API Endpoints

- `GET /`: Health check.
- `GET /auth/linkedin/login`: Initiates LinkedIn OAuth flow.
- `GET /auth/linkedin/callback`: Handles OAuth callback.
