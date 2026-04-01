# Backend Authentication System

An authentication system built with **Node.js, Express, and MongoDB**, implementing secure user authentication and authorization using JWT and refresh token rotation.

---

## Features

- JWT-based Authentication (Access + Refresh Tokens)
- Secure Refresh Token Rotation with hashing
- Email Verification using Nodemailer
- Forgot & Reset Password with expiring tokens
- Logout & Session Invalidation
- Protected Routes using Middleware
- Password Hashing using bcrypt
- Input Validation using DTOs (Joi)

---

## Key Learnings

- Implementing secure authentication is more than login/signup
- Understanding token lifecycle (access vs refresh tokens)
- Handling edge cases like token expiry and reuse attacks
- Designing scalable and maintainable backend structure

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT (jsonwebtoken)
- **Email Service:** Nodemailer
- **Validation:** Joi

---

## Environment Variables

Create a `.env` file based on `.env.example`

```
PORT=4000
NODE_ENV=development

MONGODB_URI=your_mongodb_uri

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m

SMTP_HOST=smtp.example.com
SMTP_PORT=2525
SMTP_USER=your_email
SMTP_PASS=your_password
SMTP_FROM_EMAIL=no-reply@example.com

CLIENT_URL=http://localhost:4000
```

---

## Getting Started

### 1. Clone the repository

```
git clone https://github.com/chirag-jaipal/backend-auth-system.git
cd backend-auth-system
```

### 2. Install dependencies

```
npm install
```

### 3. Setup environment variables

```
cp .env.example .env
```

Fill in your credentials.

### 4. Run the server

```
npm run dev
```

---

## API Endpoints

### Public Routes

- `POST /api/auth/register` → Register user
- `POST /api/auth/login` → Login user
- `POST /api/auth/forgot-password` → Send reset email
- `POST /api/auth/reset-password` → Reset password
- `GET /api/auth/verify-email` → Verify email
- `POST /api/auth/refresh-token` → Get new access token

---

### Protected Routes

- `GET /api/auth/me` → Get user profile
- `POST /api/auth/logout` → Logout user

---

## Security Highlights

- Refresh tokens are **hashed before storing in DB**
- Token rotation prevents reuse attacks
- Password reset invalidates existing sessions
- Sensitive data is never exposed in API responses

---

## Future Improvements

- Rate limiting (brute-force protection)
- Role-Based Access Control (RBAC)
- Frontend integration (React)
- Deployment (Render / AWS / Vercel)

---

## Contributing

Feel free to fork this repo and improve it!

---

## Contact

If you have any questions or suggestions, feel free to reach out.

---

⭐ If you found this helpful, consider giving it a star!
