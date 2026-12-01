# Primary School Educational Games

**Aprender Jugando** is a collection of educational games in Spanish (plus an English exam trainer) for primary school students, built with React + Vite. It was made for the students of Don Bosco Ramos Mejía Primary School.

🌐 **Live:** https://primary-school-educational-games.vercel.app

## Games

| Game | Route | Subject | What it practises |
|------|-------|---------|-------------------|
| 🏭 **Fábrica de Palabras** | `/word-factory` | Spanish, 1st–2nd grade | Syllable awareness: building words from syllables and counting them, across 5 stations of increasing difficulty |
| 🚀 **Cohete de Cuentas** | `/cohete-de-cuentas` | Math, 1st–3rd grade | Sums and subtractions from 1 to 99 and beyond, across 6 planets, with ten-frames and base-ten blocks as visual aids |
| 🎡 **Ruleta de Palabras** | `/ruleta-de-palabras` | Spanish vocabulary | Find a word from a topic (46 topics) starting with a free letter, against another player or the computer, with optional voice answers |
| 🦉 **Hello English!** | `/english-exam` | English, 1st–2nd grade | Preparation for the AACI oral exam (Starters level): 13 topics, listening, writing, speaking and a mock exam |

Every game reads instructions aloud in the browser and shows an ℹ️ panel with its educational goals and methodology. Speech recognition (voice answers) works best in Chrome or Edge.

## User accounts (optional)

Players can use **guest mode** (just a name, progress kept in the browser) or sign in with **Google** or **email + password** through Supabase.

- **Roles:** `student` (default), `teacher` (sees the students assigned to them) and `admin` (manages roles and teacher ↔ student assignments).
- **Progress:** every finished game is saved as a session. Game progress and total score sync across devices, and guest progress can be imported after signing up.
- **Pages:** `/mi-progreso` (student), `/docente` and `/alumno/:id` (teacher), `/admin`, `/perfil`, `/ingresar`, `/privacidad`.

If the Supabase environment variables are not set, the app runs in guest-only mode. Setup, architecture and free-plan notes are in [docs/USER_ACCOUNTS.md](docs/USER_ACCOUNTS.md).

## Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+ (required by Vite 8)
- npm

### Installation & Development

```bash
npm install          # Install dependencies
npm run dev          # Start dev server with HMR on localhost:5173
npm run build        # Build production bundle to dist/
npm run preview      # Preview the production build locally
npm run lint         # Run ESLint on all .js/.jsx files
```

To run locally with accounts enabled, create `.env.local` (git-ignored), or pull it with `vercel env pull .env.local`:

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon / publishable key>
```

## Project Structure

```
api/
└── keepalive.js             # Daily Vercel Cron: keeps the free Supabase project awake
docs/
└── USER_ACCOUNTS.md         # Accounts setup & architecture
supabase/
├── migrations/              # Schema + Row Level Security
└── templates/               # Spanish auth emails (sign-up, reset password, change email)
src/
├── games/
│   ├── word-factory/        # Fábrica de Palabras
│   ├── cohete-de-cuentas/   # Cohete de Cuentas
│   ├── ruleta-de-palabras/  # Ruleta de Palabras
│   └── english-exam/        # Hello English!
│       ├── index.jsx        # Game entry point
│       ├── components/      # Game-specific components
│       ├── data/            # Words, topics, levels
│       └── utils/           # Speech, progress, question generators
├── components/              # Shared UI (Header, Footer, GameCard, account UI, progress charts)
├── pages/                   # Home, login, profile, progress, teacher and admin dashboards
├── context/                 # Auth, user and game contexts
├── hooks/                   # useAuth, useGameTracker, useSyncedState, ...
├── lib/                     # Supabase client, progress storage, guest import
├── data/games.js            # Game registry and educational info
├── App.jsx                  # Routes
└── main.jsx                 # Application bootstrap
vercel.json                  # SPA rewrites + cron schedule
```

## Adding a Game

1. Create `src/games/{game-slug}/` with an `index.jsx`, plus `components/` and `data/` as needed.
2. Register it in `src/data/games.js` (title, icon, color, path and `educationalInfo`).
3. Add its route in `src/App.jsx`.
4. When a round finishes, call `track(...)` from `useGameTracker()` so it appears in the dashboards.
5. Store per-player progress with `useSyncedState` instead of raw `localStorage`, so it syncs for signed-in users.

## Tech Stack

- **React 19** and **React Router DOM 7**
- **Vite 8** with HMR
- **Tailwind CSS 4** via the `@tailwindcss/vite` plugin
- **Supabase** (Postgres + Auth) for optional accounts
- **Web Speech API** for text-to-speech and speech recognition
- **Vercel** for hosting, Analytics and Cron
- **ESLint** for code quality

## Development Guidelines

- Use **Tailwind utility classes** for styling.
- Game content and UI text are in Spanish (Rioplatense, using *vos*). Code, comments and commits are in English.
- Run `npm run lint` and `npm run build` before opening a pull request.

## Current Status

Four games are live in production, with optional accounts and dashboards for students, teachers and admins. Release history: [GitHub Releases](https://github.com/baustian/primary-school-educational-games/releases) (latest: **v1.4.0**).
