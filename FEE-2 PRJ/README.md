# UniLink — Student CampusConnect (Frontend-Only React + Vite)

UniLink is a clean, role-aware campus communication and connectivity portal built with **React 19** and **Vite 8** using React Context state (`AuthContext`, `DataContext`, `ThemeContext`), preloaded demonstration datasets, and `localStorage` session/theme persistence.

## Running the Frontend Application

```bash
npm install
npm run client
```

Then open `http://localhost:5173`.

## Useful Scripts

- `npm run client` — Start the Vite frontend dev server (`http://localhost:5173`)
- `npm run build` — Build the production bundle into `dist/`
- `npm test` — Execute unit & SSR component tests (`node --test tests/*.test.mjs`)
- `npx oxlint src tests` — Run static lint checks across `src/` and `tests/`

## Evaluation Documentation

- **Predefined Demo Accounts (6 Roles) & Test Cases:** [TEST_CASES_AND_DEMO_GUIDE.md](TEST_CASES_AND_DEMO_GUIDE.md)
- **Honest REST API & Backend Scope Audit:** [REST_API_AND_BACKEND_AUDIT.md](REST_API_AND_BACKEND_AUDIT.md)
