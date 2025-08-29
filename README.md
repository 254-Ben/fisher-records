## Fisher

A full-stack app to create and verify fisher records.

- Client: React + Vite + Tailwind
- Server: Node.js + Express + MongoDB (Mongoose)
- CI/CD: GitHub Actions → Client deployed to Vercel, Server deployed to Render

## Monorepo structure

```
.
├── client/           # React app (Vite)
│   ├── src/
│   ├── package.json
│   └── ...
├── server/           # Express API + Mongoose
│   ├── src/
│   ├── uploads/      # Uploaded images served statically
│   └── package.json
└── .github/workflows/
    ├── client.yml    # Lint, build, deploy to Vercel
    └── server.yml    # Install, smoke check, trigger Render deploy
```

## Requirements

- Node.js 20.x (matches CI)
- npm 10+
- MongoDB instance (local or hosted)

## Quick start

### Install dependencies

```bash
# client
cd client && npm ci

# server
cd ../server && npm ci
```

### Configure environment variables

Create `server/.env`:

```bash
# Mandatory for DB connection
MONGODB_URI=mongodb://localhost:27017/fisher

# Optional
PORT=4000
# Comma-separated origins allowed by CORS (e.g., local Vite and Vercel domain)
ALLOWED_ORIGIN=http://localhost:5173,https://your-vercel-domain.vercel.app
```

Create `client/.env`:

```bash
# Base URL for API (server)
VITE_API_URL=http://localhost:4000
```

### Run locally

```bash
# server
cd server
npm run dev

# client (in another terminal)
cd client
npm run dev
```

- Client dev server: typically http://localhost:5173
- API base: http://localhost:4000

## Scripts

### Client (`client/`)

- npm run dev — start Vite dev server
- npm run build — production build
- npm run preview — preview built app
- npm run lint — ESLint

### Server (`server/`)

- npm run dev — start with nodemon
- npm start — start with node

## API

Base URL: ${SERVER_BASE} (local: http://localhost:4000)

- GET /api/health — health check
- POST /api/fishers
  - Body (JSON):
    - fullName (string, min 2)
    - licenseNumber (string, min 3, unique)
    - expirationDate (string ISO date)
    - region (string, min 2)
    - endorsements (string[], optional)
  - 201 → created fisher document (includes publicId)
  - 400/409 on validation/duplicate
- GET /api/fishers/:id — fetch by Mongo _id
- PUT /api/fishers/:id — partial update (fields optional)
- POST /api/fishers/:id/photo — multipart upload (field: photo), sets photoUrl
- GET /api/fishers/verify/public/:publicId — fetch by public id

Static files: GET /uploads/<filename>

## Data model

Mongoose Fisher:

- fullName: String
- licenseNumber: String (unique)
- expirationDate: Date
- region: String
- endorsements: [String]
- photoUrl: String (relative path served from /uploads)
- publicId: String (short public identifier)

## Configuration

### CORS

Server reads ALLOWED_ORIGIN (comma-separated). If not set, * is allowed (dev). For production, include your Vercel domain.

### Client API base

Client reads VITE_API_URL. On Vercel, set it as a Project Environment Variable to your Render service URL (e.g., https://your-render-service.onrender.com).

## CI/CD

Workflows live in .github/workflows/.

### Client → Vercel (client.yml)

- Triggers on push/PR to main/master
- Steps: checkout, Node 20, cache npm, npm ci, npm run lint, npm run build
- On push, deploys with secrets:
  - VERCEL_TOKEN
  - VERCEL_ORG_ID
  - VERCEL_PROJECT_ID
- Working directory: client/

Vercel project:

- Framework preset: Vite/React
- Build: npm run build
- Output: dist
- Env: VITE_API_URL → Render server URL

### Server → Render (server.yml)
https://fisher-records-1.onrender.com

- Triggers on push/PR to main/master
- Steps: checkout, Node 20, cache npm, npm ci, smoke start (best‑effort)
- On push, hits RENDER_DEPLOY_HOOK secret (Render deploy hook URL)

Render service:

- Build: npm ci
- Start: npm start
- Env: MONGODB_URI, PORT (optional), ALLOWED_ORIGIN (include Vercel domain)
- Disk: enable persistent disk for uploads or use object storage in production

## Deployment notes

- Prefer object storage for images in production over local uploads/.
- Ensure CORS (ALLOWED_ORIGIN) includes the production client domain.
- Do not commit .env files; use platform secrets.

## Troubleshooting

- 409 on create: duplicate licenseNumber.
- 400 with Zod details: input validation failed.
- CORS errors: verify ALLOWED_ORIGIN and VITE_API_URL.
- Client cannot reach server on Vercel: set VITE_API_URL to Render URL.

## License

MIT
