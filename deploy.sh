#!/bin/bash

# Production Deployment Script
# Usage: ./deploy.sh [environment]

ENVIRONMENT=${1:-production}
DOCKER_IMAGE="quannn82/fe-order-app:latest"

echo "🚀 Deploying to $ENVIRONMENT..."

# Pull latest image
echo "📥 Pulling latest image..."
docker pull $DOCKER_IMAGE

# Stop existing container
echo "🛑 Stopping existing container..."
docker stop fe-order-app || true
docker rm fe-order-app || true

# Run new container
echo "▶️ Starting new container..."
docker run -d \
  --name fe-order-app \
  --restart unless-stopped \
  -p 80:80 \
  -e NODE_ENV=production \
  $DOCKER_IMAGE

# Health check
echo "🏥 Performing health check..."
sleep 10
if curl -f http://localhost/health; then
  echo "✅ Deployment successful!"
  echo "🌐 Application is running at: http://localhost"
else
  echo "❌ Health check failed!"
  docker logs fe-order-app
  exit 1
fi

echo "✨ Deployment completed!" 