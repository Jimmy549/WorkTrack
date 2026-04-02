# WorkTrack Backend Guide (A to Z)

## 1) Stack
- Framework: NestJS + TypeScript
- Database: MongoDB (Mongoose connection configured)
- Cache/Queue: Redis + Bull
- Realtime: Socket.io Gateway
- Auth: JWT + bcrypt
- Docs: Swagger/OpenAPI at `/docs`

## 2) Prerequisites
- Node.js 20+
- pnpm 10+
- MongoDB running locally/cloud
- Redis running locally/cloud

## 3) Setup
1. Go to backend folder:
   - `cd backend`
2. Install deps:
   - `pnpm install`
3. Create env file:
   - copy `.env.example` to `.env`
4. Start dev server:
   - `pnpm run start:dev`

## 4) Environment Variables
- `PORT`: API port (default `4000`)
- `CORS_ORIGIN`: frontend origins (comma separated)
- `MONGODB_URI`: Mongo connection string
- `REDIS_HOST`: Redis host
- `REDIS_PORT`: Redis port
- `JWT_SECRET`: JWT signing secret

## 5) API URLs
- Base URL: `http://localhost:4000`
- Versioned API prefix: `/api/v1`
- Swagger docs: `http://localhost:4000/docs`

## 6) Implemented Modules
- `Auth`:
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
- `Users`:
  - `GET /api/v1/users`
- `Companies`:
  - `POST /api/v1/companies`
  - `GET /api/v1/companies`
- `Teams`:
  - `POST /api/v1/teams`
  - `GET /api/v1/teams`
- `Projects`:
  - `POST /api/v1/projects`
  - `GET /api/v1/projects`
- `Tasks`:
  - `POST /api/v1/tasks`
  - `GET /api/v1/tasks`
- `Time Entries`:
  - `POST /api/v1/time-entries/start`
  - `PATCH /api/v1/time-entries/:id/stop`
  - `GET /api/v1/time-entries`
- `Dashboard`:
  - `GET /api/v1/dashboard/overview`
- `Reports`:
  - `GET /api/v1/reports/summary`

## 7) Realtime
- Gateway namespace: `/tracking`
- Event in: `heartbeat`
- Event out: `heartbeat:ack`

## 8) Queue
- Queue name: `screenshots`
- Service method: `enqueueScreenshotCapture(userId)`

## 9) Commands
- Dev: `pnpm run start:dev`
- Build: `pnpm run build`
- Prod: `pnpm run start:prod`
- Lint: `pnpm run lint`
- Test: `pnpm run test`

## 10) Next Production Steps
- Replace in-memory services with Mongo schemas/models for all modules
- Add JWT strategy/guards + role based authorization
- Add DB indexes and pagination
- Add screenshot worker processor + Cloudinary uploader
- Add activity tracker ingestion APIs (keyboard/mouse/idle/web-app usage)
- Add full report aggregation pipelines
