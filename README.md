# JLPT Vocab Flashcards

A full-stack web application for learning Japanese vocabulary using spaced repetition inspired flashcards. This project covers vocabulary from JLPT N5 to N1.

## 🚀 Features

- **JLPT Level Selection:** Study vocabulary specifically for N5, N4, N3, N2, or N1.
- **SRS-lite Logic:** The app prioritizes vocabulary you haven't seen yet and those marked as "unknown".
- **Interactive Flashcards:** Beautifully designed cards with flip animations to help active recall.
- **Progress Tracking:** Saves your study progress to the database, allowing for personalized review sessions.
- **User Authentication:** Secure login and registration system using JWT.
- **Responsive Design:** Premium UI built with Svelte and TailwindCSS, optimized for both desktop and mobile.

## 🛠️ Tech Stack

### Frontend
- **Framework:** [Svelte 5](https://svelte.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** [TailwindCSS](https://tailwindcss.com/)
- **State Management:** Svelte's native reactivity.

### Backend
- **Framework:** [NestJS](https://nestjs.com/)
- **Database:** [PostgreSQL](https://www.postgresql.org/)
- **ORM:** [Prisma](https://www.prisma.io/)
- **Auth:** [Passport.js](http://www.passportjs.org/) with JWT strategy.

---

## 🏃 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn
- PostgreSQL database

### 1. Database Setup
1. Create a new PostgreSQL database.
2. Navigate to the `backend` folder and copy `.env.example` to `.env` (if available, otherwise create one).
3. Set your `DATABASE_URL` in `backend/.env`:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/jlpt_vocab"
   ```

### 2. Backend Installation & Run
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```
The backend will be running on `http://localhost:3000`.

### 3. Frontend Installation & Run
```bash
cd frontend
npm install
npm run dev
```
The frontend will be running on `http://localhost:5173`.

---

## 📁 Project Structure

- `/frontend`: Svelte source code, components, and assets.
- `/backend`: NestJS controllers, services, and Prisma schema.
- `/backend/prisma`: Database schema and migrations.
- `/asset`: Project documentation and static resources.

## 📝 License
This project is for educational purposes.
