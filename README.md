# Daymark (Week 8)

A full-stack to-do list. Each person signs up, logs in and manages their own tasks.

- **Frontend:** React, Vite and Motion
- **Backend:** Node.js, Express and JSON Web Tokens
- **Database:** MongoDB with Mongoose

It builds on the [Week 7 REST API](https://github.com/rohit-thapa12/week7).

## Start

You need Node.js 22.9 or newer. [DATABASE_SETUP.md](DATABASE_SETUP.md) covers the database and the token key.

```
npm run setup
npm run build
```

Copy `backend/.env.example` to `backend/.env`, fill in `JWT_SECRET`, make sure MongoDB is running, then:

```
npm start
```

Open http://localhost:5000. The backend delivers both the website and the API.

To work on the frontend, keep the backend running and use `npm run dev` inside `frontend`. It opens on http://localhost:5173 and updates as you save.

## How login works

1. Signing up or logging in returns a JWT that is valid for one day.
2. The page keeps the token in memory and sends it with every task request as `Authorization: Bearer <token>`.
3. The same token is set as an HttpOnly cookie that scripts cannot read. It is only sent to `/api/auth`, where the page uses it to restore the login after a refresh. The cookie does not open the task routes.
4. Without a login, every address leads to `/login`. An expired token does the same.

Passwords are hashed with bcrypt. Login and signup allow 20 failed attempts in 15 minutes. Someone else's task answers with the same 404 as a missing one.

Logging out removes the token from the browser. A copy of the token made earlier would stay valid until it expires.

## Endpoints

| Request | What it does | Success |
| --- | --- | --- |
| `POST /api/auth/signup` | Creates an account | 201 |
| `POST /api/auth/login` | Logs in | 200 |
| `GET /api/auth/session` | Restores the login from the cookie | 200, or 204 if logged out |
| `POST /api/auth/logout` | Deletes the cookie | 204 |
| `GET /api/tasks` | Lists your tasks (`?completed=true` or `false`) | 200 |
| `POST /api/tasks` | Creates a task | 201 |
| `GET /api/tasks/:id` | Returns one task | 200 |
| `PATCH /api/tasks/:id` | Edits or completes a task | 200 |
| `DELETE /api/tasks/:id` | Deletes a task | 204 |

All task routes need the Bearer token. The Postman collection in `postman` contains every request.

## Test

```
npm test
```

## Structure

```
frontend/
  src/api.js           Every request, and the token in memory
  src/App.jsx          Session, protected routes and notifications
  src/pages/           Login, signup and dashboard
  src/components/      Task card, form, skeletons, notification bar
  src/styles.css       Design tokens and styles
backend/
  server.js            Checks the settings, connects to MongoDB, starts Express
  src/tokens.js        Creates and checks JWTs
  src/middleware/      Login check and error handler
  src/models/          User and Task schemas
  src/routes/          URL to controller mapping
  src/controllers/     Request handling
  test/                Automated tests
postman/               Postman collection
```
