# MP Police Cyber Internship ERP

Production-ready ERP portal for the Cyber Headquarters - MP Police Internship Program.

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS, ShadCN UI, Recharts
- **Backend**: Node.js, Express.js, MongoDB/Mongoose, JWT Authentication
- **AI Service**: Python FastAPI, LLM Integration (OpenAI compatible)
- **Infrastructure**: Docker, NGINX, GitHub Actions CI/CD

## Features

1. **Authentication System** - JWT-based login with RBAC (Admin/Student roles)
2. **Batch Management** - Monthly internship batch creation and student assignment
3. **Student Dashboard** - Progress tracking, attendance, tasks, notifications
4. **Attendance System** - Daily login attendance with 27-day minimum requirement
5. **Government Holiday Integration** - Indian holiday calendar integration
6. **Internship Tasks** - 3 mandatory tasks (Awareness, Project, Presentation)
7. **File Upload System** - Multi-format uploads with MIME validation (50MB limit)
8. **Daily Learning Notes** - Rich text editor with auto-save and version history
9. **AI Analytics** - LLM-powered progress evaluation and risk alerts
10. **Analytics Dashboard** - Charts, heatmaps, batch comparison
11. **Certificate Generation** - PDF certificates with eligibility checks
12. **Notification System** - Real-time notifications via Socket.IO

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB 7+
- Python 3.11+
- Docker & Docker Compose (for containerized deployment)

### Development Setup

```bash
# Clone the repository
git clone <repo-url>
cd mp-police-cyber-erp

# Backend
cd backend
cp ../.env.example .env  # Edit with your config
npm install
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev

# AI Service (new terminal)
cd ai-service
pip install -r requirements.txt
python main.py
```

### Docker Deployment

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with production values

# Build and start all services
docker compose up -d

# Seed admin user
docker compose exec backend node scripts/seed-admin.js

# View logs
docker compose logs -f
```

### Environment Variables

See `.env.example` for all configuration options.

Key variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens (use strong random string)
- `SMTP_*` - Email configuration for sending credentials
- `LLM_API_KEY` - OpenAI API key for AI analytics (optional)

## Project Structure

```
mp-police-cyber-erp/
├── frontend/          # Next.js 14 frontend
│   ├── src/
│   │   ├── app/       # App Router pages
│   │   ├── components/# React components + ShadCN UI
│   │   ├── lib/       # API client, utilities
│   │   └── types/     # TypeScript types
│   └── ...
├── backend/           # Express.js backend
│   └── src/
│       ├── config/    # App & DB config
│       ├── controllers/ # Route handlers
│       ├── middleware/  # Auth, rate limit, audit
│       ├── models/    # Mongoose schemas (13 collections)
│       ├── routes/    # API routes
│       ├── services/  # Business logic
│       ├── utils/     # Helpers
│       └── validators/# Joi validation
├── ai-service/        # FastAPI AI service
├── docker/            # Dockerfiles
├── nginx/             # NGINX config
├── scripts/           # Deployment & seed scripts
└── .github/workflows/ # CI/CD pipeline
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| POST | /api/auth/reset-password | Password reset |
| GET/POST | /api/students | Student management |
| GET/POST | /api/batches | Batch management |
| POST | /api/attendance | Mark attendance |
| GET/POST | /api/tasks | Task management |
| POST | /api/awareness-reports | Submit awareness report |
| POST | /api/projects | Submit project |
| GET/POST | /api/daily-notes | Daily learning notes |
| GET/POST | /api/certificates | Certificate generation |
| GET/POST | /api/notifications | Notifications |
| GET | /api/analytics/batch/:id | Batch analytics |
| GET | /api/holidays | Government holidays |

## Security

- Helmet HTTP security headers
- Rate limiting (general, auth, upload)
- Input validation with Joi
- JWT authentication with bcrypt password hashing
- RBAC (Admin/Student roles)
- Audit logging for all actions
- CORS configuration
- File MIME type validation

## Deployment

Deployable on AWS, DigitalOcean, or government servers. See `scripts/deployment.sh` for automated deployment.

## License

Government of Madhya Pradesh - Cyber Headquarters
