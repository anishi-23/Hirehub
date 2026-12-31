# HireHub 

HireHub is a full-stack recruitment platform that connects job seekers with recruiters. Candidates can create profiles, search and apply for jobs, upload resumes, and track application status. Recruiters can register companies, publish job listings, manage applicant records, and accept or reject applications.

The project uses React for the client experience and a Node.js/Express API for authentication, business logic, file handling, and MongoDB persistence.

## Table of Contents

- [Project Overview](#project-overview)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Data Models](#data-models)
- [API Areas](#api-areas)
- [Directory Structure](#directory-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Available Scripts](#available-scripts)
- [Development Workflow](#development-workflow)
- [Production Mode](#production-mode)
- [Known Setup Notes](#known-setup-notes)
- [Contributing](#contributing)

## Project Overview

HireHub provides separate workflows for the two supported roles:

### Student

- Register and sign in
- Maintain personal and professional profile information
- Upload a profile photo and resume
- Search jobs by title or description
- View company and job information
- Submit applications
- Review previously submitted applications

### Recruiter

- Register and sign in
- Create and update company profiles
- Create and update job openings
- Review applicants for each job
- Change an applicant's status to pending, accepted, or rejected

The application uses role values (`student` and `recruiter`) to tailor the sign-up, navigation, and recruiter-facing screens.

## Core Features

- Cookie-based JWT authentication
- Password hashing with bcrypt
- Protected recruiter and profile operations
- Cloudinary uploads for profile photos, resumes, and company logos
- MongoDB-backed users, companies, jobs, and applications
- Job search and keyword filtering
- Duplicate application prevention
- Recruiter company and job management
- Applicant status management
- Responsive React interface with Tailwind CSS
- Local persisted UI state through React Context
- Light and dark theme support

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7 |
| Styling | Tailwind CSS 4, Radix UI primitives |
| Client State | React Context and `useReducer` |
| HTTP Client | Axios |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens, HTTP-only cookies |
| Password Security | bcryptjs |
| File Storage | Cloudinary |
| File Upload Parsing | Multer |
| Development Runner | concurrently |

## Project Architecture

HireHub follows a client-server architecture with a shared repository for both applications.

```text
Browser
  |
  |  React routes and UI components
  v
Vite Frontend  <--- development proxy /api --->  Express API
                                                     |
                                                     | Mongoose
                                                     v
                                                   MongoDB

                                             Cloudinary upload APIs
                                                     ^
                                                     |
                                             Multer + API routes
```

### Request Flow

1. A React page or custom hook sends an HTTP request to `/api`.
2. During development, Vite proxies API requests to the Express server on port `5000`.
3. Express parses JSON or multipart uploads and routes the request to the matching API handler.
4. Protected routes verify the JWT stored in the HTTP-only `token` cookie.
5. Route handlers read or update Mongoose models.
6. Multer buffers file uploads for optional Cloudinary processing.
7. Express returns JSON responses to the React client.

### Frontend Architecture

- `frontend/src/pages` contains route-level views.
- `frontend/src/components` contains reusable interface sections and UI primitives.
- `frontend/src/hooks` contains data-loading hooks.
- `frontend/src/state` contains the shared application state and dispatch actions.
- `frontend/src/App.jsx` defines the public, candidate, and recruiter routes.
- `frontend/vite.config.js` sets the source alias and development API proxy.

### Backend Architecture

- `backend/server.js` loads environment variables, connects to MongoDB, and starts HTTP listening.
- `backend/app.js` creates the Express application and mounts middleware and routes.
- `backend/routes/api.js` is the centralized REST route module.
- `backend/middleware/auth.js` validates authenticated requests.
- `backend/models` defines Mongoose schemas and relationships.
- `backend/utils/db.js` validates and creates the MongoDB connection.

## Data Models

### User

Stores:

- Full name, email, phone number, and password
- Role (`student` or `recruiter`)
- Profile biography and skills
- Resume URL and original resume filename
- Profile photo URL

### Company

Stores:

- Company name, description, website, location, and logo
- Owning recruiter user ID

### Job

Stores:

- Title, description, requirements, salary, and location
- Job type, experience level, and open position count
- Associated company
- Recruiting user who created the job
- Referenced job applications

### Application

Stores:

- Applicant user
- Target job
- Status (`pending`, `accepted`, or `rejected`)

Relationships are represented with Mongoose object references:

- A company belongs to a recruiter.
- A job belongs to a company and is created by a recruiter.
- An application belongs to an applicant and a job.

## API Areas

All backend endpoints are available below the `/api` prefix.

### Users

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/user/register` | Register a student or recruiter |
| `POST` | `/api/user/login` | Authenticate and set the token cookie |
| `GET` | `/api/user/logout` | Clear the authentication cookie |
| `PUT` | `/api/user/update` | Update a protected user profile |

### Companies

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/company/register` | Register a company |
| `GET` | `/api/company/getcompanies` | Get the current user's companies |
| `GET` | `/api/company/getcompanybyid/:id` | Get a company by ID |
| `PUT` | `/api/company/updatecompany/:id` | Update company information and logo |

### Jobs

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/job/getalljobs` | Search and list jobs |
| `GET` | `/api/job/getadminjobs` | Get the current recruiter's jobs |
| `GET` | `/api/job/getjobbyid/:id` | Get a job by ID |
| `POST` | `/api/job/postjob` | Create a job |
| `PUT` | `/api/job/updatejob/:id` | Update a job |

### Applications

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/application/getappliedjobs` | Get the current user's applications |
| `POST` | `/api/application/applyjob/:id` | Apply for a job |
| `GET` | `/api/application/applicants/:id` | Get applicants for a job |
| `PUT` | `/api/application/updatestatus/:id` | Update application status |

## Directory Structure

```text
hirehub-job-portal/
├── backend/
│   ├── app.js              # Express app configuration
│   ├── server.js           # Database connection and server startup
│   ├── middleware/
│   │   └── auth.js         # JWT authentication middleware
│   ├── models/
│   │   ├── Application.js
│   │   ├── Company.js
│   │   ├── Job.js
│   │   └── User.js
│   ├── routes/
│   │   └── api.js          # REST API routes
│   └── utils/
│       └── db.js           # MongoDB connection
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── state/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── globals.css
│   │   └── main.jsx
│   └── vite.config.js
├── .env.example
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB, either local or hosted by MongoDB Atlas
- A Cloudinary account for image and resume uploads

### Installation

```bash
git clone [https://github.com/anishi-23/hirehub-job-portal.git](https://github.com/anishi-23/hirehub-job-portal.git)
cd hirehub-job-portal
npm install
```

Copy the environment template:

```bash
copy .env.example .env
```

Update the values in `.env`, then start both development servers:

```bash
npm run dev
```

The frontend is available at `http://localhost:5173`, and the API listens on `http://localhost:5000` by default.

## Environment Configuration

Create a `.env` file in the repository root.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hirehub
SECRET_KEY=replace_with_a_long_random_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Configuration details:

- `PORT` controls the Express server port.
- `MONGO_URI` must use `mongodb://` or `mongodb+srv://`.
- `SECRET_KEY` signs and verifies JWT values.
- Cloudinary variables enable profile, resume, and logo uploads.
- `.env` is the local secrets file and must not be committed.

For MongoDB Atlas, URL-encode reserved characters in the database user's password and use the generated Atlas connection string.

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Vite and the Express API concurrently with backend watch mode |
| `npm run build` | Create the production frontend build in `frontend/dist` |
| `npm start` | Start the Express server |

## Development Workflow

The development command starts:

- Vite for React and hot module replacement
- Node.js with `--watch` for automatic backend restarts

Vite forwards `/api` requests to the Express server according to `frontend/vite.config.js`.

## Production Mode

Build and serve the application from one Express process:

```bash
npm run build
npm start
```

Express serves `frontend/dist` for frontend assets and sends unmatched `GET` requests to `frontend/dist/index.html`. API requests use the `/api` prefix.

## Known Setup Notes

- MongoDB must be running and accessible before starting the backend.
- The backend fails with a clear configuration error if `MONGO_URI` is missing or invalid.
- Cloudinary credentials are required for profile photo, resume, and company logo uploads.
- JWT authentication is stored in an HTTP-only cookie.

## Contributing

1. Create a branch for the change.
2. Keep frontend and backend changes scoped to one feature or fix.
3. Verify the development workflow with `npm run dev`.
4. Build the client with `npm run build`.
5. Open a pull request with setup details and test results.
