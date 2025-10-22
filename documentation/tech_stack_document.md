# Tech Stack Document

This document explains the technology choices for the Tinder-Clone Auth Starter in simple, everyday language. It covers how each part works together to give you a fast, secure, and easy-to-extend foundation for your Tinder-like application.

## Frontend Technologies

We chose these tools to build a smooth, responsive user interface that developers and non-technical people alike can understand and use:

- **Next.js (App Router)**
  - Provides file-based routing, server-side rendering (SSR), and integrated API routes.
  - Lets pages load faster by pre-rendering content on the server.
- **React 19**
  - The core library for building interactive UI components (like buttons, forms, and cards).
- **Tailwind CSS v4**
  - A utility-first CSS framework that speeds up styling by using small, reusable classes (for colors, spacing, typography).
- **Radix UI Primitives & shadcn/ui**
  - Ready-made, accessible UI components (modals, dropdowns, dialogs) that ensure a consistent look and feel.
- **Lucide Icons**
  - A comprehensive set of vector icons to visually enhance buttons, tabs, and navigation.
- **next-themes**
  - Enables easy dark mode support, letting users switch between light and dark themes seamlessly.
- **react-hook-form & Zod (Client-side validation)**
  - Helps you build forms with instant validation feedback (e.g., proper email format, password strength) before data even reaches the server.
- **Zustand (Optional State Management)**
  - A lightweight library for managing client-side state (user profiles, matches, chat messages) in a predictable way.
- **react-tinder-card**
  - A specialized library for swipe gestures, giving you ready-to-use mechanics for the swipe interface.

## Backend Technologies

The backend powers authentication, data storage, and business logic. Here's what we use:

- **Next.js API Routes**
  - Lets you set up REST-style endpoints directly in your Next.js project under `app/api/`.
- **Better Auth**
  - A battle-tested library handling email/password signup, login, logout, session management, and protected routes.
- **PostgreSQL**
  - A reliable relational database for storing users, profiles, swipes, matches, and messages.
- **Drizzle ORM**
  - Provides a type-safe way to define database schemas and run queries in TypeScript.
- **Drizzle Kit (Migrations)**
  - Manages database schema changes over time, ensuring safe updates as you add new features.
- **Zod (Server-side validation)**
  - Validates incoming data at each API endpoint, preventing bad or malicious input from corrupting your database.
- **Node.js Runtime**
  - The underlying JavaScript environment that executes your Next.js backend code.

## Infrastructure and Deployment

These tools and setup choices make development consistent, deployment simple, and the system reliable:

- **Docker**
  - Provides a consistent local environment for PostgreSQL (and, if needed, other services). Just run `docker-compose up` and you’re ready.
- **Vercel**
  - Our primary hosting platform, optimized for Next.js apps, offering automatic scaling, global CDN, and zero-configuration deployments.
- **Git & GitHub**
  - Version control and collaboration. Track every change, review code with pull requests, and roll back if needed.
- **GitHub Actions (CI/CD)**
  - Automate linting, formatting, and tests on every commit, so your main branch always stays healthy.
- **ESLint & Prettier**
  - Enforce consistent code style and catch common mistakes early.
- **Environment Variables**
  - Securely manage sensitive data (database URLs, API keys, auth secrets) outside of your code.

## Third-Party Integrations

We rely on trusted services to extend functionality without reinventing the wheel:

- **Email Service (e.g., Resend or SendGrid)**
  - Sends transactional emails (account verification, password reset links) securely and reliably.
- **Pusher or WebSocket Service**
  - Enables real-time chat and match notifications between users, creating a dynamic, live experience.

## Security and Performance Considerations

We’ve incorporated best practices to keep user data safe and ensure the app stays snappy:

- **Secure Authentication**
  - Better Auth manages salted + hashed passwords and session cookies, preventing unauthorized access.
  - Protected routes and middleware ensure only logged-in users can access core screens (swipe, chat).
- **Data Validation**
  - Zod schemas on both client and server block malformed or malicious input (invalid email, too short password).
- **Environment Isolation**
  - Docker keeps your development database separate from production, reducing accidental data loss or leaks.
- **HTTPS & TLS**
  - Vercel provides SSL certificates by default, ensuring all data in transit is encrypted.
- **Server-Side Rendering & Caching**
  - Next.js renders static parts (like user profile cards) on the server for speed, while interactive parts run on the client.
- **Code Splitting & Lazy Loading**
  - Breaks the app into smaller bundles so users only download what they need, improving initial load times.

## Conclusion and Overall Tech Stack Summary

In summary, this Tinder-Clone Auth Starter brings together a modern, battle-tested collection of technologies that balance developer productivity, user experience, security, and scalability:

- **Frontend**: Next.js (App Router) + React 19 + Tailwind CSS + Radix UI + shadcn/ui + Lucide Icons + next-themes
- **Backend**: Next.js API Routes + Better Auth + PostgreSQL + Drizzle ORM (+ Migrations) + Zod
- **Infrastructure**: Docker + Vercel + GitHub + GitHub Actions + ESLint & Prettier + Environment Variables
- **Integrations**: Email service (Resend/SendGrid) + real-time chat (Pusher/WebSockets)

This stack aligns perfectly with your goals:

- Rapid setup and development of login, registration, and password reset flows
- Secure handling of user data and sessions
- A polished, responsive UI with dark mode support
- A clear, modular foundation ready for features like swiping, matching, and real-time messaging

By following this Tech Stack, you’ll have a reliable, maintainable, and extensible foundation for building your full-fledged Tinder-style application.