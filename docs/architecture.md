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

- Presentation tier decision: Keep React routing and view composition in `App.tsx`; keep API URL construction and fetch behavior in `src/api/client.ts`; implement each capability in a focused component under `src/components` with accessible loading, empty, success, and error states.
- Logic tier decision: Keep Express routes thin and expose explicit service functions in `src/services/octofitService.ts`. Routes will validate transport/error status boundaries, while services handle Mongoose lookups and domain behavior. Invalid identifiers and missing references will return deliberate 4xx responses rather than uncaught cast or server errors.
- Data tier decision: Put required-field and reference shape validation in Mongoose schemas under `src/models`. Use `seed.ts` to create or update stable demo records with upserts, preserve unrelated application data, and reconcile existing demo users with their previous team memberships.
- Activity tracking approach: Require `userId`, `teamId`, `type`, and `minutes`; verify that both ObjectIds are well formed and that the referenced user and team exist. Store `user`, `team`, `type`, `minutes`, computed `points`, and `occurredAt` in a new activity. Return one activity from the POST response and list activities through the GET route.
- Team management approach: Require a non-empty team name and mascot in the Mongoose schema and reject team creation without a name with `400`. Preserve submitted team members, default an omitted members array to an empty array, and expose member ObjectIds in both create and list responses.
- Leaderboard approach: Aggregate `Activity.points` by team, join team names, sort by descending `totalPoints`, and assign 1-based ranks in that order.
- Workout suggestions approach: Look up the user by the route's email address and return a deliberate 4xx if no user exists. Match the first recommendation to the user's fitness goal or recent activity type, explain the match in `reason`, and select the result from seeded or stored `Workout` records.

## Test plan

- Run from the repository root unless a command says otherwise.
- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Fails if required model fields, team member defaults, workout fields, or idempotent seed behavior do not satisfy the data contract.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Fails if activities or teams are not validated and created correctly, leaderboard aggregation is wrong, or workout suggestions do not match and distinguish users.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Fails if components bypass the shared API client or omit loading, empty, success, or accessible error behavior.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Fails on TypeScript errors or package/build configuration problems after the API implementation is complete.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Fails on TypeScript, React, routing, or Vite build problems after the presentation implementation is complete.

Implementation order:

1. Add Mongoose required-field and reference validation, then run the data-tier contract.
2. Complete seed and activity/team service behavior, then run the API contract incrementally if needed.
3. Complete leaderboard aggregation and workout matching, then rerun the API contract.
4. Implement shared API consumption and all four presentation components, then run the frontend contract.
5. Run both build commands and rerun the relevant targeted suites after any fixes.
