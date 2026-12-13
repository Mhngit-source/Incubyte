# Event Ticket Booking System

A full-stack Event Ticket Booking System built for the Incubyte Software Craftsperson Apprenticeship assessment. 

## Tech Stack
- **Backend:** Node.js, TypeScript, Express, Prisma ORM, SQLite
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Testing:** Jest, Supertest (TDD)
- **Authentication:** JWT (JSON Web Tokens)

## Architecture
The backend is built using Domain-Driven Design principles, separated into modules (`auth`, `events`, `bookings`). It uses a service-layer pattern to ensure business logic is isolated from Express controllers and database calls. 
The entire backend was built using **Test-Driven Development (TDD)**, strictly following the Red-Green-Refactor cycle.

## How to Run Locally

### Backend
1. `cd backend`
2. `npm install`
3. `npx prisma migrate dev --name init`
4. `npx prisma generate`
5. `npm run dev` (Server runs on `http://localhost:3000`)

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev` (App runs on `http://localhost:5173`)

## Test Report
To run the backend tests, use `cd backend` and run `npm test`.
The suite covers 22 tests across Auth, Event Creation, Search, Booking, and Cancellation rules.

*(Place your screenshot here! Drag and drop your screenshot into the VS Code markdown file to insert it automatically)*

## My AI Usage
- **Tools Used:** ChatGPT (GPT-5)
- **How I used them:**
  - I used ChatGPT to scaffold the initial project structure (Prisma schema, Jest config, tsconfig).
  - I used ChatGPT to generate failing tests (Red phase) for the complex business logic (e.g., seat validation, unique event codes, cancellation rules) before writing the implementation (Green phase).
  - I asked ChatGPT to help debug a Prisma Foreign Key constraint error in my tests, which taught me how cascading deletes and test isolation work in relational databases.
  - I used ChatGPT to generate the boilerplate for the React UI components, which I then styled with Tailwind CSS.
- **Reflection:**
  AI significantly sped up the boilerplate and testing process. However, I learned that AI-generated tests can sometimes miss edge cases (like ensuring seats don't decrement if a booking fails), so I had to carefully review and refine the business logic. The biggest takeaway is that AI is a fantastic pair programmer, but I still had to own the architecture and ensure the TDD principles were followed strictly.