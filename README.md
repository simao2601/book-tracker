# Book Tracker

A web application for keeping track of books you have read, are reading, or want to read.
It replaces reading lists and notes scattered across different places.
It is designed for students and anyone who reads for pleasure.
Users log in, place books on the shelves of their own bookcase, update their reading status and follow their progress.

![Bookcase with three books](docs/screenshots/app/03-bookcase-logged-in.png)

## Contents

- [Quick start with Docker](#quick-start-with-docker)
- [How to use it](#how-to-use-it)
- [Requirements](#requirements)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Data model](#data-model)
- [API](#api)
- [Configuration](#configuration)
- [Local development](#local-development)
- [Testing](#testing)
- [Project management](#project-management)
- [Limitations](#limitations)
- [Future improvements](#future-improvements)

## Quick start with Docker

You need [Git](https://git-scm.com/) and [Docker Desktop](https://www.docker.com/products/docker-desktop/), with Docker running.

1. Download the project:

   ```bash
   git clone https://github.com/simao2601/book-tracker.git
   cd book-tracker
   ```

2. Create the configuration file:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Generate a random secret:

   ```bash
   docker run --rm node:26-alpine node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Open `backend/.env` and replace the value of `JWT_SECRET` with the text that appears.

4. Start the application:

   ```bash
   docker compose up -d --build
   ```

5. Check that the three services are running:

   ```bash
   docker compose ps
   ```

   ![Three services running](docs/screenshots/docker/01-docker-compose-ps.png)

6. Open <http://localhost:8080> and create an account.

To stop the application, run `docker compose down`. The data is kept in a Docker volume.
Running `docker compose down -v` also deletes the data.

## How to use it

| To | Do this |
|---|---|
| Create an account | On the first screen, choose **Create an account** |
| Add a book | Choose **Add a book**, fill in the form and choose the status |
| See the details of a book | Click its spine |
| Move a book to another shelf | Click its spine, choose **Edit** and change the status |
| Delete a book | Click its spine, choose **Delete** and confirm |
| See only one shelf | Use the filters above the bookcase, which also show the number of books |

![Login screen](docs/screenshots/app/02-login.png)

![Bookcase filtered by status](docs/screenshots/app/04-filter-by-status.png)

## Requirements

### Functional

1. User can sign up and log in.
2. User can add a book.
3. User can view a list of their own books.
4. User can edit a book, including its status and notes.
5. User can delete a book.
6. User can filter books by status.
7. User can see how many books are in each status.

### Non-functional

- Readable and maintainable code
- Validation of user input, both in the browser and on the server
- Clear error handling
- Responsive user interface
- Basic security: hashed passwords and protected routes
- Runs with Docker
- Documentation in Markdown

## Tech stack

| Part | Technology |
|---|---|
| Language | JavaScript |
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser` |
| Tests | Node.js test runner |
| Tools | Git, GitHub, Docker, nginx, Postman, VS Code |

## Architecture

```mermaid
flowchart LR
  user([Browser]) -->|localhost:8080| web[frontend<br>nginx + React build]
  web -->|/api| api[backend<br>Node.js + Express]
  api -->|Mongoose| db[(db<br>MongoDB)]
```

Each box is a container started by Docker Compose. The browser only talks to nginx, which serves the page and forwards every request that starts with `/api` to the backend. The two sides communicate through a REST API with JSON.

A request to the backend follows this path: route → `requireAuth` → controller → model → database.

```text
book-tracker/
├── backend/
│   ├── app.js            Express application and routes
│   ├── index.js          Connects to the database and starts the server
│   ├── config/           Database connection
│   ├── controllers/      What each endpoint does
│   ├── middleware/       Login check for protected routes
│   ├── models/           User and Book schemas
│   ├── routes/           Endpoints
│   ├── tests/            API tests
│   └── utils/            Shared error handling
├── frontend/
│   ├── nginx.conf        Serves the page and forwards /api
│   ├── src/api/          Requests to the backend
│   ├── src/components/   React components
│   ├── src/utils/        Look of each book spine
│   └── tests/            Unit tests
├── docs/screenshots/     Application, Docker, Postman and test screenshots
└── docker-compose.yml
```

### Authentication

- Passwords are never stored. Only their bcrypt hash is saved.
- After login, the server sends a signed token that is valid for 7 days, in an `httpOnly` cookie that scripts on the page cannot read.
- Every book request checks the token and only reaches books that belong to that user. A book that belongs to someone else returns `404`.

### Book spines

The colour, height and width of each spine are calculated from the title, so the same book always looks the same and no images are needed.

## Data model

```mermaid
erDiagram
  USER ||--o{ BOOK : owns
  USER {
    ObjectId _id
    string name
    string email "unique"
    string passwordHash
    date createdAt
    date updatedAt
  }
  BOOK {
    ObjectId _id
    ObjectId owner "User"
    string title
    string author
    string status "to-read, reading or read"
    string notes "optional"
    date createdAt
    date updatedAt
  }
```

## API

All book endpoints and `/api/auth/me` require login.

| Method | Endpoint | Description | Success | Used in the page by |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | Create an account and log in | `201` | Sign up screen |
| `POST` | `/api/auth/login` | Log in | `200` | Login screen |
| `POST` | `/api/auth/logout` | Log out | `200` | **Log out** button |
| `GET` | `/api/auth/me` | Get the current user | `200` | Opening the page |
| `POST` | `/api/books` | Create a book | `201` | **Add a book** form |
| `GET` | `/api/books` | List the user's books | `200` | Bookcase |
| `GET` | `/api/books?status=reading` | List books with one status | `200` | Direct API use |
| `GET` | `/api/books/:id` | Get one book | `200` | Direct API use |
| `PATCH` | `/api/books/:id` | Change a book | `200` | **Edit** form |
| `DELETE` | `/api/books/:id` | Delete a book | `200` | **Delete** button |

The page loads all the books once and filters them in the browser, because it also needs them all for the counts.

Errors return a JSON object with a `message`:

| Code | Meaning |
|---|---|
| `400` | Missing or invalid data |
| `401` | Not logged in, or wrong email or password |
| `404` | Book not found |
| `409` | Email already registered |
| `500` | Server error |

Example request to `POST /api/books`:

```json
{
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "status": "reading",
  "notes": "Recommended by a friend"
}
```

Example error response:

```json
{
  "message": "Book validation failed: title: Title is required"
}
```

Screenshots of the requests are in [docs/screenshots/postman](docs/screenshots/postman).

## Configuration

The backend reads these variables from `backend/.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port of the server | `3000` |
| `MONGO_URI` | Address of the database | `mongodb://127.0.0.1:27017/book-tracker` |
| `JWT_SECRET` | Secret used to sign the login token | A long random text |

Docker Compose sets `PORT` and `MONGO_URI` by itself, so only `JWT_SECRET` matters there.
The `.env` file is not stored in the repository.

## Local development

This runs the backend and the frontend outside Docker, so that changes appear immediately. You also need [Node.js](https://nodejs.org/) 26.

Create `backend/.env` as described in the quick start, then start the database:

```bash
docker compose up -d db
```

Start the backend:

```bash
cd backend
npm install
npm run dev
```

Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

## Testing

The database must be running for the backend tests. They use a separate database, `book-tracker-test`, so they never touch real data.

```bash
cd backend
npm install
npm test
```

```bash
cd frontend
npm install
npm test
```

| Test case | Expected result |
|---|---|
| List books without login | `401` |
| Sign up | `201`, and the password is not returned |
| Sign up with a short password | `400` |
| Sign up with a repeated email | `409` |
| Log in with a wrong password | `401` |
| Create, filter, edit and delete a book | Every step works, and the deleted book returns `404` |
| Create a book without a title | `400` |
| See, edit or delete a book of another user | Empty list and `404` |
| Same title | Same spine every time |
| Long title | Wider spine and smaller text |

![Backend test results](docs/screenshots/tests/01-backend-tests.png)

The API was also tested by hand with Postman, and the page was tested by hand in the browser.

## Project management

- **Tasks:** [GitHub Project board](https://github.com/users/simao2601/projects/2), with the columns Todo, In Progress and Done. Each task is a GitHub issue.
- **Milestones:** concept and planning, backend, frontend, user accounts, tests and Docker, documentation.
- **Branches:** the first version was built on `main`. User accounts, and tests with Docker, were each developed in a `feature/` branch and merged with a pull request.
- **Commits:** a commit that completes a task closes its issue, for example `Closes #5`.

## Limitations

- The application runs on the local computer. It is not deployed online.
- Before going online it needs HTTPS and the `Secure` option on the login cookie.
- There is no limit on login attempts.
- Users cannot reset their password or delete their account.
- Books are typed in by hand.

## Future improvements

- Search by title or author
- Fill in book details automatically from an online catalogue
- Page progress and yearly reading goals
- Password reset by email
- Online deployment
