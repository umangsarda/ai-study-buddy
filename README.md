# AI Study Buddy

A full-stack personal learning platform where students can organize notes, generate AI-powered summaries and flashcards, search notes by meaning using semantic search, and practice with spaced repetition and quizzes.

This repository contains a Next.js + TypeScript application with PostgreSQL (Neon), pgvector for semantic search, Clerk for authentication, and OpenAI API for AI features. Use this README for quick setup and deployment.

## Features

- **Notebooks & Notes** — Create notebooks for each course/topic, add and edit notes inside them
- **AI Summaries** — Generate concise summaries and key points from any note using OpenAI (GPT-4o-mini)
- **Flashcard Generation** — Turn any note into a Q&A flashcard deck with one click
- **Spaced Repetition** — Review flashcards with Again/Hard/Good/Easy buttons; cards are scheduled based on your responses
- **Quiz Mode** — Select a notebook and generate multiple-choice quizzes from its content
- **Semantic Search** — Find notes by meaning, not just keywords (e.g., search "graph traversal" and find your BFS/DFS note even if those exact words aren't in the query). Powered by pgvector embeddings
- **Auth & RBAC** — Secure login/signup via Clerk; each user can only access their own notebooks and notes

## Architecture

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│   Frontend   │──────▶│   Next.js API    │──────▶│  PostgreSQL  │
│   Next.js    │       │   Routes         │       │  (Neon)      │
│   Tailwind   │       │                  │       │  + pgvector  │
└──────────────┘       └────────┬─────────┘       └──────────────┘
                                │
                       ┌────────▼─────────┐
                       │   OpenAI API     │
                       │   (GPT-4o-mini)  │
                       └──────────────────┘
```

The frontend and backend both live inside Next.js — pages are in the App Router, API logic runs through Next.js API routes. PostgreSQL (hosted on Neon) stores all data including vector embeddings via the pgvector extension. Prisma is used as the ORM. OpenAI handles summarization, flashcard generation, and creating embeddings for semantic search.

## Tech Stack

| Layer         | Technology                        |
| ------------- | --------------------------------- |
| Frontend      | Next.js, TypeScript, Tailwind CSS |
| Backend       | Next.js API Routes                |
| Database      | PostgreSQL (Neon) + Prisma ORM    |
| Vector Search | pgvector extension                |
| Auth          | Clerk                             |
| AI            | OpenAI API (GPT-4o-mini)          |
| Deployment    | Vercel + Neon                     |
| CI/CD         | GitHub Actions                    |

## Prerequisites

- Node.js 18+ (recommended)
- npm (or pnpm / yarn) — this project uses npm scripts in examples
- PostgreSQL database with pgvector support (Neon recommended — free tier includes pgvector)
- Clerk account for authentication
- OpenAI API key with credits

Confirm Node is installed:

```bash
node -v
```

## Install & Run (Dev)

1. Clone the repo:

```bash
git clone https://github.com/umangsarda/ai-study-buddy.git
cd ai-study-buddy
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables (see section below)

4. Push the database schema:

```bash
npx prisma generate
npx prisma db push
```

5. Run in development mode:

```bash
npm run dev
```

Open **http://localhost:3000** to view the app.

## Build & Preview (Production)

Build the app:

```bash
npm run build
```

Preview locally:

```bash
npm start
```

## Deployment

- **Vercel** — Connect your GitHub repo to Vercel. It auto-detects Next.js and handles the build. Add your environment variables in the Vercel dashboard under Settings → Environment Variables.
- **Database** — Neon runs as a managed service, no separate deployment needed. Just make sure `DATABASE_URL` is set in your deployment environment.

## Environment & Secrets

Create a `.env` file in the root directory. Do NOT commit `.env` — it is already included in `.gitignore`.

```env
DATABASE_URL="your-neon-connection-string"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
CLERK_SECRET_KEY=your-clerk-secret-key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
OPENAI_API_KEY=your-openai-api-key
```

## Project Structure

```
src/
  app/
    (auth)/          # Sign-in and sign-up pages (Clerk)
    (main)/          # Dashboard, notebooks, notes, search, study pages
    api/             # API routes (notebooks, notes, ai, search)
    layout.tsx       # Root layout with Clerk provider
  components/        # Reusable UI components (Navbar, NoteEditor, FlashcardViewer, etc.)
  lib/
    prisma.ts        # Prisma client instance
    openai.ts        # OpenAI client instance
    embeddings.ts    # Embedding generation and vector search helpers
prisma/
  schema.prisma      # Database schema (Notebook, Note, Flashcard, Embedding models)
public/              # Static assets
```

## Tips & Debugging

- If Clerk auth isn't working locally, double-check that both `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are set correctly in `.env`
- If semantic search returns no results, make sure pgvector extension is enabled on your Neon database and embeddings have been generated for your notes
- If AI features are slow on first use, that's normal — OpenAI API calls take 1-3 seconds. Results are cached after the first generation
- For Prisma schema changes, run `npx prisma db push` to sync with your database
