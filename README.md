# FluoRain

FluoRain is a Nepal-focused mental health support platform concept. The project is being developed as a final-year project, beginning with the application structure and development setup.

## Project areas

- `frontend/` — React and Tailwind CSS web application
- `backend/` — Node.js and Express API
- `database/` — MongoDB connection and data models

## Technology

React, Vite, Tailwind CSS, Node.js, Express, and MongoDB.

## Development commands

Install dependencies with `npm install`. Start the frontend with `npm run dev` and the API with `npm run server`. Configure the MongoDB connection in a local `.env` file; do not commit that file.

### Password reset emails

Set the following values in the backend's local `.env`, then restart the API.

- `GMAIL_SENDER` — the Gmail address that sends reset emails.
- `GMAIL_APP_PASSWORD` — a Google App Password for that account. Google requires 2-Step Verification. Use an App Password instead of the account's regular password.
- `APP_PUBLIC_URL` — the frontend URL recipients can open. For local development use `http://localhost:5173/`. Use your deployed HTTPS URL when sending to people on other devices.

Reset links expire after 30 minutes. A successful password reset invalidates the user's existing sign-in sessions.

To use Resend instead, leave `GMAIL_SENDER` unset and configure `RESEND_API_KEY` and `PASSWORD_RESET_FROM` with a verified sender.
