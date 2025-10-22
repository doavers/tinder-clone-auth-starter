# Tinder-Clone-Auth-Starter: Project Requirements Document

## 1. Project Overview

**Paragraph 1:**
Tinder-Clone-Auth-Starter is a full-stack web application scaffold designed to kickstart a Tinder-like dating app with a secure, email/password–based authentication system. Its main purpose is to provide developers with a pre-configured codebase that handles user registration, login, session management, and password reset flows out of the box. This lets you focus immediately on building unique features—like profile creation, swipe interactions, and matching logic—without wasting time on boilerplate auth code.

**Paragraph 2:**
The project is being built to solve the common pain point of setting up reliable, production-ready authentication in modern JavaScript apps. By using best-in-class tools—Next.js for SSR and routing, Better Auth for auth flows, Drizzle ORM + PostgreSQL for data storage, and Tailwind CSS + Radix UI for theming and accessibility—it ensures that security, scalability, and developer experience are covered from day one. Success will be measured by the ability to register new users, log them in, protect routes, and reset passwords securely and reliably in both development and production environments.

---

## 2. In-Scope vs. Out-of-Scope

**In-Scope (v1):**
- Email/password registration (sign-up) with form validation
- User login (sign-in) with session handling
- Password reset flow:
  - “Forgot Password” page to request a reset link
  - Token-based “Reset Password” page to choose a new password
- Protected dashboard route (`/dashboard`) only accessible by authenticated users
- Basic UI components for forms, inputs, buttons (using Radix UI + shadcn/ui)
- Input validation (client and server): email format, password strength
- Notification system (toasts) for success/error messages
- Database schema and migrations for `users` and `sessions` tables
- Docker setup for local PostgreSQL instance
- ESLint/Prettier configuration for code quality

**Out-of-Scope (v1):**
- User profile editing (photos, bio, interests)
- Swiping interface, matching algorithm, and real-time chat
- Social logins (OAuth via Google/Facebook/etc.)
- Push notifications or in-app messaging
- Analytics, reporting dashboards
- Mobile-native wrappers (React Native, Swift, Kotlin)

---

## 3. User Flow

**Paragraph 1:**
A new visitor lands on the landing page and can choose to Sign Up or Sign In. If they click “Sign Up,” the user is presented with a registration form (email, password, confirm password). Upon submission, client-side validation (powered by react-hook-form + Zod) ensures data correctness. If valid, the form calls the Next.js API route `/api/auth/sign-up`, which creates a new user record via Better Auth and Drizzle ORM. On success, the user receives a confirmation toast and is redirected to the protected Dashboard.

**Paragraph 2:**
If an existing user clicks “Sign In,” they see a login form with email and password fields. After passing client and server validation at `/api/auth/sign-in`, a session cookie is set and the user is forwarded to `/dashboard`. If they forget their password, they click “Forgot Password,” go to `/forgot-password`, enter their email, and get sent a reset link. That link leads to `/reset-password/[token]`, where they set a new password. Once complete, they’re directed back to the Sign In page to log in with their new credentials.

---

## 4. Core Features

- **Authentication**
  - Sign-Up API (`/api/auth/sign-up`)
  - Sign-In API (`/api/auth/sign-in`)
  - Sign-Out API (`/api/auth/sign-out`)
  - Session management with HTTP-only cookies
- **Password Reset**
  - Request reset token (`/api/auth/forgot-password`)
  - Validate token & update password (`/api/auth/reset-password`) 
- **Protected Routes**
  - Middleware (`middleware.ts`) to guard `/dashboard` and future secure pages
- **UI Components**
  - Form inputs, buttons, modals (Radix UI + shadcn/ui) 
  - Theming (light/dark mode via next-themes)
  - Toast notifications for feedback
- **Validation**
  - Client: react-hook-form + Zod schemas
  - Server: Zod on API routes
- **Database Layer**
  - Drizzle ORM definitions for `users` & `sessions`
  - Drizzle Kit migrations for schema updates
- **DevOps & Tooling**
  - Docker compose for PostgreSQL
  - ESLint & Prettier rules
  - Vercel-ready build config

---

## 5. Tech Stack & Tools

**Frontend:**
- Next.js (App Router, file-based SSR)
- React 19 (UI library)
- Tailwind CSS v4 (utility-first styling)
- Radix UI & shadcn/ui (accessible UI primitives)
- Lucide Icons (iconography)
- next-themes (light/dark mode)
- react-hook-form + Zod (form handling & validation)

**Backend:**
- Next.js API Routes (Node.js)
- Better Auth (authentication flows)
- PostgreSQL (relational database)
- Drizzle ORM & Drizzle Kit (type-safe schema & migrations)

**Infrastructure & Tools:**
- Docker & Docker Compose (local DB env)
- ESLint & Prettier (code quality)
- Vercel (hosting)
- SendGrid or Resend (email service for password resets)

---

## 6. Non-Functional Requirements

- **Performance:**
  - Initial page load ≤ 2s (on 3G simulated network)
  - API response time ≤ 100ms for auth endpoints
- **Security:**
  - TLS for all client-server traffic
  - HTTP-only, Secure cookies for sessions
  - OWASP Top 10 compliance (SQL injection, XSS protection)
  - Rate limiting on login & reset endpoints (e.g., 5 attempts/minute)
- **Scalability:**
  - Stateless API routes, sticky sessions optional
  - Database connection pooling
- **Usability & Accessibility:**
  - WCAG 2.1 AA compliance for forms
  - Mobile-first responsive design
  - Clear error messages and success toasts

---

## 7. Constraints & Assumptions

- Must run on Node.js v18+ and modern browsers
- PostgreSQL must be available (via Docker or managed service)
- Environment variables provided for DB URL, session secret, email API key
- Email service chosen supports transactional emails and templates
- Developer has Docker and Git installed locally
- Vercel account set up for production deployment

---

## 8. Known Issues & Potential Pitfalls

- **Email Deliverability:** Spam filters may block reset emails. Mitigation: use verified domain, DKIM/SPF records, and built-in retries.
- **Rate Limits:** Email service or DB could throttle requests. Mitigation: implement backoff and user-friendly error pages.
- **Session Expiry Edge Cases:** Users with expired tokens might see 401 errors. Mitigation: global error handler to redirect to Sign In with an explanatory message.
- **SSR vs. Client Hydration:** Next.js server components must not rely on window/document. Mitigation: clearly mark interactive components with "use client".
- **Migration Conflicts:** Multiple developers running Drizzle migrations can cause drift. Mitigation: Use a shared migration folder, lock files, and CI checks.


---

This PRD is intended as the definitive guide for the AI-powered development of your Tinder-Clone Auth Starter. All subsequent technical specs (Tech Stack Docs, Frontend Guidelines, Backend Structure, etc.) should reference and adhere to these requirements without deviation.