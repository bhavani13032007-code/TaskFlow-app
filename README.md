# TaskFlow - Task Management Application

## Requirements
- Node.js (LTS)
- MongoDB Atlas account or local MongoDB
- VS Code

## Setup
1. Extract the ZIP and open the `task-management-app` folder in VS Code.
2. Open a terminal in that folder and run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to a new file named `.env`.
4. Add your MongoDB connection string and a long random JWT secret to `.env`.
5. Start the application:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5000

## Features
- User registration and login
- Password hashing with bcrypt
- JWT-protected task APIs
- Create, view, update, and delete tasks
- User-specific task access
- Pending, In Progress, and Completed statuses
- Due dates and responsive layout

## Notes
- Do not share or commit your `.env` file.
- Real-time WebSocket updates are not included in this starter version.
