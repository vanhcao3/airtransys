# Deployment Guide

## 🚀 Quick Deploy

### Using Docker Compose (Recommended)
```bash
# Deploy to production
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Using Docker directly
```bash
# Pull and run
docker pull quannn82/fe-order-app:latest
docker run -d -p 80:80 --name fe-order-app quannn82/fe-order-app:latest
```

### Using deployment script
```bash
chmod +x deploy.sh
./deploy.sh production
```

## 🌐 Cloud Deployment

### Vercel
1. Connect your GitHub repository
2. Vercel will auto-deploy on push
3. Configure environment variables in Vercel dashboard

### Netlify
1. Connect your GitHub repository
2. Build command: `npm run build:prod`
3. Publish directory: `dist`

### AWS ECS
1. Create ECS cluster
2. Create task definition using the Docker image
3. Create service and deploy

### Google Cloud Run
```bash
# Deploy to Cloud Run
gcloud run deploy fe-order-app \
  --image quannn82/fe-order-app:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 🔧 Environment Variables

### Production
```env
NODE_ENV=production
VITE_MY_API_URL=https://api.yourdomain.com
VITE_APP_TITLE=Food Order App
```

### Development
```env
NODE_ENV=development
VITE_MY_API_URL=http://localhost:8000
VITE_APP_TITLE=Food Order App (Dev)
```

## 📊 Monitoring

### Health Check
```bash
curl http://your-domain.com/health
```

### Logs
```bash
# Docker logs
docker logs fe-order-app

# Docker Compose logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔄 CI/CD Pipeline

### GitHub Actions
1. Add secrets to GitHub repository:
   - `DOCKER_USERNAME`: Your Docker Hub username
   - `DOCKER_PASSWORD`: Your Docker Hub password/token

2. Push to main branch to trigger deployment

### Manual Deployment
```bash
# Build and push
docker build -f Dockerfile.npm -t quannn82/fe-order-app:latest .
docker push quannn82/fe-order-app:latest

# Deploy
./deploy.sh
```

## 🛠️ Troubleshooting

### Container won't start
```bash
# Check logs
docker logs fe-order-app

# Check if port is in use
netstat -tulpn | grep :80
```

### Health check fails
```bash
# Check if nginx is running
docker exec fe-order-app nginx -t

# Check nginx logs
docker exec fe-order-app tail -f /var/log/nginx/error.log
```

### Image pull fails
```bash
# Login to Docker Hub
docker login

# Pull with specific tag
docker pull quannn82/fe-order-app:1.0.0
``` 