# Student Management

A Vue 3, Pinia, Vue Router, Express, and MongoDB application for managing students, courses, and enrollments. The original assignment is in [ASSIGNMENT.md](./ASSIGNMENT.md).

## Requirements

- Node.js 20.19+ or 22.12+ and npm (Node 24 is also supported).
- MongoDB Community Edition running locally on port 27017.

On Windows, start the MongoDB service from Services, or run `net start MongoDB` in an administrator terminal if MongoDB was installed as a service. Alternatively, start `mongod` with your MongoDB installation's configured database path. On other platforms, start MongoDB using the instructions for your installation.

## Install and run

From the repository root:

```powershell
npm install
npm run build
npm start
```

If PowerShell blocks `npm.ps1` due to its execution policy, use `npm.cmd` in place of `npm` in these commands.

Open **http://localhost:3000**. The server serves the production build and supports refreshing any of the application routes. MongoDB collections and indexes are created automatically; no seed data or manual database setup is needed.

The committed `.env` contains the local-only settings:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

Keep credentials and other secrets out of this file. `MONGODB_URI` selects the local database, and `PORT` controls the Express server port. Environment variables already set in the shell take precedence.

## Development

Start the backend with `npm start` in one terminal and run `npm run dev` in another. Vite prints its local URL and proxies API requests to the backend at port 3000. If `PORT` is changed, update the Vite proxy in `vite.config.js` as well.

Run integration tests with `npm test` while local MongoDB is running. The tests create and delete their own uniquely named temporary database and do not use the application database.

## Behavior

- Search students by name or ID, add students, and delete them.
- Add, list, and delete courses.
- Enroll an existing student in a course and view each course roster.
- Student IDs, course IDs, and student/course enrollment pairs must be unique.
- Deleting a student or course also deletes its enrollments. Mutations are serialized within the application server to keep enrollment checks and deletions consistent; run one server instance against the database.
