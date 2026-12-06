## M1: Proposal and API design
Member: Nathaniel Oseni
Contributions: Designed the structure of the project, built the repo, and completed the steps in the checklist for M1

## M2: Express Rest API

Member: Nathaniel Oseni
Contributions: Completed all of the steps in the checklist for M2, including project setup, routing, error handling, validation, 
extenal API usage, and testing.

## M3: Next.js frontend

Member: Nathaniel oseni
Contributions: Setup for Next.js app in web/, configured the /api rewrite and API_URL environment variable, created the pages including the goals list, goal detail (dynamic route with notFound handling), create goal form and edit goal form. Provided API validation errors next to the fields. Added loading, empty, and error states, and a React Context showing messages when a goal is created or updated. Also created a book search page which gets results through the Express endpoint.

## M4: MongoDB persistence

Member: Nathaniel oseni
Contributions: Worked alone on M4. Did the MongoDB connection, Mongoose models for Goal and Entry, error handling, filter/sort/pagination for goals, goals list controls, and the seed script.

## M5: Authentication and security

Member: Ranveer Singh Dhillon

Contributions:
- Implemented user registration and login using bcryptjs password hashing.
- Added session-based authentication using express-session and connect-mongo.
- Implemented logout and current-user authentication endpoints.
- Protected goal and entry API routes with authentication middleware.
- Added resource ownership checks to prevent users from accessing or modifying another user's goals and entries.
- Added Helmet security headers and authentication rate limiting.
- Integrated frontend authentication context, registration, login, logout, and protected-page behavior.
- Added a one-time legacy-data migration to assign existing M4 goals to the explicitly designated account while preserving existing entries.
- Tested authentication, logout, session invalidation, resource ownership, unauthorized access, and existing M4 data preservation.

## M6: Production deployment and testing

Member: Ranveer Singh Dhillon

Contributions:
- Prepared the frontend and API for production deployment.
- Configured the Express API deployment on Render.
- Connected the production API to MongoDB Atlas.
- Configured the Next.js frontend deployment on Vercel.
- Set up production environment variables and frontend-to-backend communication.
- Updated deployment documentation in the root README.md.
- Updated and secured frontend dependencies and verified the production build.
- Tested production registration, login, logout, and authenticated user sessions.
- Tested goal creation, editing, deletion, and entry creation in production.
- Verified goal filtering, sorting, pagination, and Open Library book search.
- Checked the production application's mobile responsiveness.
