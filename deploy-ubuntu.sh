#!/bin/bash

# Ubuntu Server Deployment Script
# Usage: ./deploy-ubuntu.sh

DOCKER_IMAGE="quannn82/fe-order-app:latest"
CONTAINER_NAME="fe-order-app"

echo "🚀 Deploying to Ubuntu Server..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Installing Docker..."
    sudo apt update
    sudo apt install -y docker.io docker-compose
    sudo systemctl start docker
    sudo systemctl enable docker
    sudo usermod -aG docker $USER
    echo "✅ Docker installed. Please logout and login again, then run this script."
    exit 1
fi

# Check if Docker is running
if ! sudo systemctl is-active --quiet docker; then
    echo "🔄 Starting Docker service..."
    sudo systemctl start docker
fi

# Stop and remove existing container
echo "🛑 Stopping existing container..."
sudo docker stop $CONTAINER_NAME 2>/dev/null || true
sudo docker rm $CONTAINER_NAME 2>/dev/null || true

# Pull latest image
echo "📥 Pulling latest image..."
sudo docker pull $DOCKER_IMAGE

if [ $? -ne 0 ]; then
    echo "❌ Failed to pull image. Trying to login..."
    sudo docker login
    sudo docker pull $DOCKER_IMAGE
fi

# Run new container
echo "▶️ Starting new container..."
sudo docker run -d \
  --name $CONTAINER_NAME \
  --restart unless-stopped \
  -p 80:80 \
  -e NODE_ENV=production \
  $DOCKER_IMAGE

# Health check
echo "🏥 Performing health check..."
sleep 10
if curl -f http://localhost/health; then
    echo "✅ Deployment successful!"
    echo "🌐 Application is running at: http://$(hostname -I | awk '{print $1}')"
else
    echo "❌ Health check failed!"
    sudo docker logs $CONTAINER_NAME
    exit 1
fi

echo "✨ Deployment completed!"

# Show container status
echo "📊 Container status:"
sudo docker ps | grep $CONTAINER_NAME 