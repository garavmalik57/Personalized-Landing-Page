# Local Server Setup Guide

This guide will help you start the application on your local server.

## Prerequisites

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **Python 3.8+** (optional, only if you want to run the ML model)
- **npm** (comes with Node.js)

## Quick Start

### Step 1: Install Dependencies

First, install the Node.js dependencies for the frontend and backend:

```bash
npm install
```

If you want to run the Python ML model, install Python dependencies:

```bash
cd backend
pip install -r requirements.txt
cd ..
```

### Step 2: Start the Backend Server

Open a terminal and run:

```bash
npm run server
```

This will start the Express backend server on **http://localhost:3001**

You should see:
```
Loaded X mobile phones
Server running on http://localhost:3001
```

### Step 3: Start the Frontend Development Server

Open a **new terminal** (keep the backend server running) and run:

```bash
npm run dev
```

This will start the Vite frontend server on **http://localhost:5173**

You should see:
```
VITE vX.X.X  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### Step 4: Access the Application

Open your browser and navigate to:
**http://localhost:5173**

## Running Both Servers Together

You need **two terminal windows**:

**Terminal 1 (Backend):**
```bash
npm run server
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

## Troubleshooting

### Port Already in Use

If port 3001 or 5173 is already in use:

**For Backend (port 3001):**
- Edit `server/index.js` and change `const PORT = 3001;` to another port (e.g., 3002)
- Update the frontend API calls if needed

**For Frontend (port 5173):**
- Vite will automatically try the next available port
- Or edit `vite.config.ts` and change the port number

### CSV File Not Found

Make sure the CSV file exists at:
```
public/data/Flipkart_Mobiles_Cleaned_1.csv
```

### Dependencies Not Installed

If you see module errors, make sure you've run:
```bash
npm install
```

## Available Scripts

- `npm run dev` - Start frontend development server (Vite)
- `npm run server` - Start backend server (Express)
- `npm run build` - Build frontend for production
- `npm run preview` - Preview production build

## Server URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Endpoints**: http://localhost:3001/api/*

## Notes

- The backend server must be running for the frontend to work properly
- The Python ML model (`backend/model.py`) is separate and optional
- User behavior data is saved to `userBehavior.json` in the root directory



