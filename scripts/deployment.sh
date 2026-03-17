#!/bin/bash

set -e

echo "=========================================="
echo "MP Police Cyber Internship ERP - Deployment"
echo "=========================================="

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed"
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "Error: Docker Compose is not installed"
    exit 1
fi

# Check .env file
if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo "IMPORTANT: Edit .env with your actual configuration before proceeding!"
    echo "  - Set MONGODB_URI"
    echo "  - Set JWT_SECRET (use a strong random string)"
    echo "  - Set SMTP credentials"
    echo "  - Set LLM_API_KEY (optional, for AI features)"
    echo "  - Set ADMIN_EMAIL and ADMIN_PASSWORD"
    exit 1
fi

# Build and start services
echo ""
echo "Building Docker images..."
docker compose build

echo ""
echo "Starting services..."
docker compose up -d

echo ""
echo "Waiting for services to start..."
sleep 10

# Health check
echo ""
echo "Running health checks..."

# Backend health
if curl -s http://localhost:5000/api/health | grep -q "success"; then
    echo "  Backend: OK"
else
    echo "  Backend: FAILED"
fi

# AI Service health
if curl -s http://localhost:8000/health | grep -q "healthy"; then
    echo "  AI Service: OK"
else
    echo "  AI Service: FAILED"
fi

# Frontend health
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo "  Frontend: OK"
else
    echo "  Frontend: Starting..."
fi

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Access the application:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:5000/api/health"
echo "  AI Service: http://localhost:8000/health"
echo "  NGINX Proxy: http://localhost"
echo ""
echo "To seed admin user:"
echo "  docker compose exec backend node scripts/seed-admin.js"
echo ""
echo "To view logs:"
echo "  docker compose logs -f"
echo ""
echo "To stop:"
echo "  docker compose down"
echo ""
