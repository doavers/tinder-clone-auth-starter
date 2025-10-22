# Backend Structure Document

## 1. Backend Architecture

Our backend is built on Next.js’s App Router with a modular, service-oriented approach. We leverage a combination of modern design patterns and frameworks to ensure clear separation of concerns, maintainability, and performance:

- **Next.js API Routes**: Each functional area (authentication, profiles, swipes, matches, messages) lives under its own folder (`/app/api/auth`, `/app/api/profiles`, etc.).  
- **Server & Client Components**: Static data (user profiles) is rendered on the server for speed, while interactive features (card swiping, real-time chat) run in the browser as client components.  
- **Service Layer**: Business logic (matching, swipes, notifications) is encapsulated in service modules under `lib/`, keeping API route handlers lean.  
- **Repository Pattern via Drizzle ORM**: Database operations are abstracted into well-typed repository modules, making queries reusable, testable, and safe.  
- **TypeScript Everywhere**: End-to-end type safety reduces runtime errors and improves developer experience.  

How this supports our goals:

- **Scalability**: Modular APIs and Next.js’s auto-scaling on Vercel let us grow horizontally without rearchitecting.  
- **Maintainability**: A clear folder structure and service/repository patterns make onboarding and feature additions straightforward.  
- **Performance**: Server-side rendering for static content and caching at the edge (via Vercel and CDN) ensure sub-200ms response times for key data.

## 2. Database Management

We use a relational SQL database with a type-safe ORM:

- **Database Technology**:
  - PostgreSQL (hosted via a managed cloud provider, e.g., AWS RDS or Supabase).  
  - Local development uses Docker for a consistent environment.  
- **ORM**:
  - Drizzle ORM for schema definitions, type-safe queries, and migrations via Drizzle Kit.  
- **Data Practices**:
  - **Migrations**: All schema changes tracked in versioned migration files.  
  - **Seed Scripts**: Optional seed data for development and testing.  
  - **Environment Variables**: Database credentials and secrets stored in `.env` files and Vercel’s environment settings.  
  - **Backups**: Automated daily snapshots of the production database.

## 3. Database Schema

### Human-Readable Overview

- **users**: Core account table (email, hashed password, timestamps).  
- **sessions**: Tracks active user sessions with secure tokens.  
- **password_reset_tokens**: One-time tokens for password reset flows.  
- **profiles**: Extended user data (display name, bio, age, photos).  
- **swipes**: Records user actions (like/dislike) on other profiles.  
- **matches**: Mutual likes between two users.  
- **conversations**: Chat threads created when a match occurs.  
- **messages**: Individual chat messages in a conversation.

### SQL Schema (PostgreSQL)

```sql
-- 1. users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. sessions
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. password_reset_tokens
CREATE TABLE password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. profiles
CREATE TABLE profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(100),
  bio TEXT,
  age INTEGER,
  photos TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. swipes
CREATE TABLE swipes (
  id SERIAL PRIMARY KEY,
  swiper_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  swiped_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  liked BOOLEAN NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (swiper_id, swiped_id)
);

-- 6. matches
CREATE TABLE matches (
  id SERIAL PRIMARY KEY,
  user_a INTEGER REFERENCES users(id) ON DELETE CASCADE,
  user_b INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (LEAST(user_a, user_b), GREATEST(user_a, user_b))
);

-- 7. conversations
CREATE TABLE conversations (
  id SERIAL PRIMARY KEY,
  match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. messages
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 4. API Design and Endpoints

We follow a RESTful style with Next.js API routes. All endpoints live under `/app/api`:

- **/api/auth/**
  - `POST /sign-up`: Create new user, hash password, return session token.  
  - `POST /sign-in`: Validate credentials, create a new session.  
  - `POST /sign-out`: Invalidate session token.  
  - `POST /forgot-password`: Generate reset token, send email.  
  - `POST /reset-password`: Validate token, update password.

- **/api/profiles/**
  - `GET /[userId]`: Fetch a user’s public profile.  
  - `POST /`: Create or update the logged-in user’s profile.  

- **/api/swipes/**
  - `POST /`: Record a swipe action (like/dislike).

- **/api/matches/**
  - `GET /`: List current user’s matches.  
  - `POST /check`: Check if a mutual like occurred and create a match.

- **/api/conversations/**
  - `GET /[matchId]`: Fetch or create a conversation thread for a match.

- **/api/messages/**
  - `GET /[conversationId]`: Fetch all messages in a conversation.  
  - `POST /`: Send a new message to a conversation.

**Authentication & Authorization**

- Protected routes use middleware (`middleware.ts`) to check for a valid session token.  
- Zod schemas validate request bodies and return clear error messages on failure.

## 5. Hosting Solutions

- **Vercel (Frontend + API Routes)**
  - Global edge network for near-instant response times.  
  - Automatic build & deploy on Git pushes.  
- **Managed PostgreSQL**
  - Hosted on AWS RDS, Supabase, or similar.  
  - Automated backups, high availability, read replicas for scaling.
- **Docker**
  - Local development database in a Docker container for consistency across environments.

**Benefits**:

- **Reliability**: 99.99% uptime SLAs on Vercel and managed DB.  
- **Scalability**: Horizontal scaling on Vercel; DB read replicas.  
- **Cost-Effectiveness**: Pay-as-you-grow model, free tiers during development.

## 6. Infrastructure Components

- **Load Balancer**: Vercel’s automatic distribution of traffic across edge instances.  
- **CDN**: Vercel’s built-in CDN caches static assets and API responses at edge nodes worldwide.  
- **Caching**:
  - HTTP caching headers for profile and match data.  
  - Optional Redis for session lookup or rate limiting (self-hosted or managed like RedisLabs).  
- **Container Registry**: Docker images for local dev stored in a private registry (optional).  
- **Edge Functions**: Future-proof ability to run lightweight functions closer to users for ultra-low latency.

## 7. Security Measures

- **Authentication**: Better Auth handles secure password hashing (bcrypt/Argon2) and session token management.  
- **Authorization**: Middleware guards all protected resources, verifying session tokens on each request.  
- **Data Encryption**:
  - TLS 1.2+ enforced for all traffic.  
  - At-rest encryption on the managed database.  
- **Input Validation**: Zod schemas in each API route to prevent injection attacks and schema mismatches.  
- **Environment Variables**: Secrets (DB passwords, JWT secrets) never checked into code.  
- **Security Headers**: HTTP headers (CSP, HSTS, X-Frame-Options) configured in `next.config.js` or via Vercel settings.

## 8. Monitoring and Maintenance

- **Error Tracking**: Sentry integration for capturing runtime errors in API routes and client components.  
- **Performance Monitoring**: Vercel Analytics for page load times; custom logs sent to Datadog or Logflare.  
- **Logs**: Structured logs in JSON format, aggregated by a log management service.  
- **CI/CD**: GitHub Actions workflows to run ESLint, Prettier, and tests (Playwright/Cypress for E2E).  
- **Database Migrations**: Drizzle Kit ensures safe, reversible schema changes.  
- **Automated Backups & Health Checks**: Daily DB snapshots and uptime monitoring alerts.

## 9. Conclusion and Overall Backend Summary

This backend combines Next.js API Routes, Better Auth, Drizzle ORM, and PostgreSQL to deliver a secure, scalable, and maintainable foundation for your Tinder-style application. Key highlights:

- **Modular Architecture**: Clear separation of API routes, service logic, and data access layers.  
- **Type Safety**: TypeScript + Drizzle ORM reduce runtime errors and accelerate feature development.  
- **Robust Security**: Industry-standard authentication, encryption, and validation practices protect user data.  
- **Scalable Hosting**: Vercel’s global edge and a managed SQL database ensure reliability as user traffic grows.  
- **Extensibility**: Well-defined database schema and API patterns make adding features like password reset, social login, matching algorithms, and real-time chat straightforward.

With this setup, your team can confidently build out user profiles, swipe interactions, matching logic, and chat functionality, all on a proven, high-performance backend platform.