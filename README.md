# Test Portal

Test Portal is an exam practice platform where students take timed quizzes and review their performance. Administrators manage subjects, quizzes, student accounts, and test results through a separate dashboard.

## What you can do

- **Students** can create an account, browse active quizzes, take timed tests, review scores and past attempts, and track their progress.
- **Administrators** can create quizzes manually or import them from JSON, make quizzes available to everyone or assign them to selected students, manage subjects and student accounts, review individual attempts, and read contact messages.

## Repository layout

| Directory | Role | Stack | Local URL |
| --- | --- | --- | --- |
| [`TestPortal-Web`](./TestPortal-Web) | Student app | React, Vite, Tailwind CSS, Recharts | `http://localhost:5173` |
| [`TestPortal-Admin`](./TestPortal-Admin) | Admin dashboard | React, Vite, Tailwind CSS | `http://localhost:5174` |
| [`TestPortal-Backend`](./TestPortal-Backend) | Shared API and database access | Node.js, Express, Mongoose, MongoDB | `http://localhost:5000` |

## Run locally

Use Node.js 24, npm, and a MongoDB instance you can connect to. Each app has its own `package.json` and lockfile. On Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is disabled.

### 1. Start the API

Create `TestPortal-Backend/.env` with the following values. Replace the example admin credentials, verification code, and signing secret with values for your setup.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-an-admin-password
```

Use a base URI without a database path, query string, or trailing slash. The API appends `/TestPortal` to it. For subject logo uploads, also set `CLOUDINARY_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_SECRET_KEY` in the backend `.env`. Keep backend credentials out of version control.

Run the following commands from the repository root.

```sh
cd TestPortal-Backend
npm ci
npm run start:dev
```

Open `http://localhost:5000/` to check the API. It returns `{"status":"ok","message":"Test Portal API"}` once MongoDB is reachable.

### 2. Start the student and admin apps

Create a `.env` file in **each** frontend directory with the same API base URL. If you changed `PORT`, update the URL in both files.

```dotenv
VITE_BACKEND_URL=http://localhost:5000
```

Start the student app in one terminal from the repository root.

```sh
cd TestPortal-Web
npm ci
npm run dev
```

Start the admin app in another terminal from the repository root.

```sh
cd TestPortal-Admin
npm ci
npm run dev
```

### 3. Create and take your first quiz

1. Open the admin app at `http://localhost:5174`. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then enter the code configured as `DEFAULT_OTP`.
2. Create a subject, then open **Add Test**. Enter the questions manually or import the [example quiz JSON](./TestPortal-Admin/src/assets/example_quiz/Example-Test.json). Choose the subject, leave visibility set to all students, and click **Create Test**. New tests are active by default.
3. Open the student app at `http://localhost:5173`, create an account, and take the quiz. You can review the submission in the student app and under **Test Results** in the admin dashboard.

## Build and deployment

Run `npm run lint` or `npm run build` from either frontend directory. The build writes to that app's `dist/` directory. Use `npm run preview` to inspect a production build locally.

Each app includes a `vercel.json` for deployment as a separate Vercel project. Set the project root to the corresponding app directory. Configure the backend environment variables in the API project, then set `VITE_BACKEND_URL` to the deployed API origin in both frontend projects before building them.

## Contributing

Run the lint and build scripts for any frontend you change. For API changes, start the backend with `npm run start:dev` and verify the affected flow against a development database.

## License

Test Portal is released under the [MIT License](./LICENSE).
