# 🧠 Full-Stack Quiz Platform

A full-featured quiz application built with **React (Vite)**, **Node.js**, **Express**, and **PostgreSQL**.  
It supports multiple user roles, secure authentication, dynamic quiz creation, and a beautiful themeable UI.

---

## 🚀 Features

- **User Roles:**  
  - 🧑‍🏫 **Admin:** Create and manage quizzes.  
  - 🎓 **Student:** Attempt quizzes and view scores.
- **Secure Authentication:**  
  JWT-based authentication using secure `HttpOnly` cookies.
- **Dynamic Quiz Creation:**  
  Create quizzes with any number of options (3–5).
- **Password-Protected Quizzes:**  
  Optional password field for restricted access.
- **Admin Dashboard:**  
  Tabbed interface showing all created quizzes.
- **Student Dashboard:**  
  “Available” and “Attempted” quizzes displayed separately.
- **Interactive Quiz Experience:**  
  - Built-in timer with auto-submit.  
  - Auto-save progress during the attempt.  
  - Prevents re-attempting completed quizzes.
- **Detailed Results:**  
  Review correct and incorrect answers after submission.
- **Themeable UI:**  
  Switch between light and dark modes.

---

## 🧩 Tech Stack

**Frontend:** React, Vite, Tailwind CSS, React Router  
**Backend:** Node.js, Express.js  
**Database:** PostgreSQL  
**Authentication:** JWT via HttpOnly Cookies

---

## ⚙️ Getting Started

Follow the steps below to set up the project locally.

### ✅ Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)
- [PostgreSQL](https://www.postgresql.org/download/)

---

## 🖥️ Backend Setup

```bash
# 1. Clone the repository (or navigate to your project directory)
git clone <your_repo_url>
cd quiz_app_backend

# 2. Install dependencies
npm install

# 3. Create a new PostgreSQL database
# Example:
# CREATE DATABASE quiz_db;

# 4. Set up environment variables
# Create a file named `.env` in the backend root (see sample below)

# 5. Initialize the database schema
psql -U your_username -d quiz_db -f src/models/db_setup.sql

# 6. Start the backend server
npm run dev


The backend will run on:
➡️ http://localhost:5000

🌐 Frontend Setup
# 1. Move to the frontend directory
cd ../quiz_app_frontend

# 2. Install dependencies
npm install

# 3. Set up environment variables
# Create a file named `.env.local` in this folder (see sample below)

# 4. Start the frontend server
npm run dev


The frontend will be available at:
➡️ http://localhost:5173

🧾 Configuration Files
Backend (quiz_app_backend/.env)
# Server
PORT=5000

# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/quiz_db"

# JWT
JWT_SECRET="this-is-a-very-strong-and-long-secret-key-for-jwt"
JWT_EXPIRES_IN="1h"

# Admin Registration Secret
ADMIN_SIGNUP_SECRET="make-admin-secret"

# Environment
NODE_ENV="development"

Frontend (quiz_app_frontend/.env.local)
# API Base URL
VITE_API_BASE_URL=http://localhost:5000/api

📡 API Endpoints Overview
Method	Endpoint	Description	Access
POST	/auth/register	Register as a new user (student/admin)	Public
POST	/auth/login	Log in a user	Public
POST	/auth/logout	Log out and clear session	Public
GET	/quizzes	Get all quizzes with attempt status	Protected
POST	/quizzes/:id/start	Start a quiz after password verification	Protected
POST	/quizzes/:id/submit	Submit quiz answers	Protected
GET	/quizzes/submissions/:id	Get a past quiz submission	Protected
POST	/quizzes	Create a new quiz	Admin Only
GET	/quizzes/my-quizzes	Get quizzes created by logged-in admin	Admin Only
GET	/quizzes/admin/:id	Get detailed quiz info for admin	Admin Only
🧑‍💻 Running the Project

Use two terminals for the backend and frontend:

Terminal 1: Backend

cd quiz_app_backend
npm run dev


Terminal 2: Frontend

cd quiz_app_frontend
npm run dev


Now open the app in your browser:
🌐 http://localhost:5173
