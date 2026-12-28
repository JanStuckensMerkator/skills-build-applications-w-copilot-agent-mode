# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep API URL construction and JSON fetching in the shared client, and use a shared hook/card pattern for loading, error, empty, and success states. Each capability screen renders its own API data.
- Logic tier decision: Keep validation and capability behavior in explicit service functions called by the `/api/*` routes. Return deliberate 4xx errors for invalid input, malformed or missing references, and unknown users.
- Data tier decision: Enforce required fields and basic value constraints in Mongoose schemas. Seed stable demo teams, users, activities, and workouts with upserts; preserve unrelated records and reconcile a demo user's previous team membership.
- Activity tracking approach: Accept user/team IDs, activity type, and positive minutes; validate ID formats and referenced records before creating. Compute points from minutes and record the occurrence time.
- Team management approach: Require a non-empty name and mascot, validate any supplied member IDs against existing users, and default omitted members to an empty list.
- Leaderboard approach: Aggregate activity points by team, sort totals descending, and assign 1-based ranks.
- Workout suggestions approach: Find the user by email and choose a workout matching their fitness goal or recent activity, with a reason; return 404 when the user does not exist.

## Test plan

- Data tier: `npm run test:data --prefix octofit-tracker/backend` — passed (5/5). Failures indicate schema validation or seed/idempotency regressions.
- API: `npm run test:api --prefix octofit-tracker/backend` — passed (4/4). Failures indicate API behavior, validation/status-code, aggregation, or recommendation regressions.
- Frontend: `npm test --prefix octofit-tracker/frontend` — passed (15/15). Failures indicate rendering, API loading/error/empty state, or accessibility regressions.
- Backend build: `npm run build --prefix octofit-tracker/backend` — passed. Failures indicate backend TypeScript compilation errors.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — passed. Failures indicate frontend TypeScript or production-bundling errors.
- Full backend suite: `npm run test --prefix octofit-tracker/backend` — passed (9/9).
