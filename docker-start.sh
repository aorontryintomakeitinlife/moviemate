#!/bin/bash

# Quick start script for Docker deployment
# This script builds and starts the MovieMate application using Docker

echo "🐳 Starting MovieMate with Docker..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Build and start containers
echo "📦 Building Docker images..."
docker-compose build

echo ""
echo "🚀 Starting containers..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
if curl -f http://localhost:8000/docs > /dev/null 2>&1; then
    echo "✅ Backend is running at http://localhost:8000"
else
    echo "⚠️  Backend may still be starting..."
fi

if curl -f http://localhost/ > /dev/null 2>&1; then
    echo "✅ Frontend is running at http://localhost"
else
    echo "⚠️  Frontend may still be starting..."
fi

echo ""
echo "🎬 MovieMate is starting!"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "To view logs: docker-compose logs -f"
echo "To stop: docker-compose down"

