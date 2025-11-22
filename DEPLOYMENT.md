# Deployment Guide: MovieMate with Docker and Jenkins

This guide explains how to deploy MovieMate using Docker and Jenkins, and why each step is necessary.

## Table of Contents
1. [Why Docker?](#why-docker)
2. [Why Jenkins?](#why-jenkins)
3. [Prerequisites](#prerequisites)
4. [Local Docker Deployment](#local-docker-deployment)
5. [Jenkins Setup](#jenkins-setup)
6. [Understanding the Files](#understanding-the-files)

---

## Why Docker?

### Problem Docker Solves:
- **"It works on my machine"** - Different developers have different environments
- **Dependency conflicts** - Python/Node versions differ between machines
- **Deployment complexity** - Manual setup is error-prone
- **Scaling difficulty** - Hard to replicate exact environment

### Docker Benefits:
1. **Consistency**: Same environment everywhere (dev, staging, production)
2. **Isolation**: Each service runs in its own container, no conflicts
3. **Portability**: Run anywhere Docker is installed
4. **Scalability**: Easy to spin up multiple instances
5. **Version Control**: Images are versioned, can rollback easily

---

## Why Jenkins?

### Problem Jenkins Solves:
- **Manual deployments** - Error-prone, time-consuming
- **Inconsistent processes** - Each developer deploys differently
- **No deployment history** - Can't track what was deployed when
- **Slow feedback** - Find bugs only after manual deployment

### Jenkins Benefits:
1. **Automation**: Push code → automatic build → automatic deploy
2. **Consistency**: Same deployment process every time
3. **History**: Track all deployments, easy rollback
4. **Testing**: Run tests before deployment
5. **Notifications**: Alert team of deployment status

---

## Prerequisites

### Required Software:
```bash
# Install Docker
# macOS: Download Docker Desktop
# Linux: sudo apt-get install docker.io docker-compose

# Install Jenkins
# See: https://www.jenkins.io/doc/book/installing/
```

### Verify Installation:
```bash
docker --version
docker-compose --version
```

---

## Local Docker Deployment

### Step 1: Build and Run with Docker Compose

**Why this step?** Docker Compose orchestrates multiple containers (backend + frontend) and handles networking between them.

```bash
# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up -d
```

**What happens:**
1. Builds backend image (installs Python dependencies)
2. Builds frontend image (builds React app, serves with nginx)
3. Creates network for containers to communicate
4. Starts both containers
5. Maps ports: 80 (frontend) and 8000 (backend)

**Access the app:**
- Frontend: http://localhost
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Step 2: Verify Services

```bash
# Check running containers
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## Jenkins Setup

### Step 1: Install Jenkins

**Why Jenkins?** Provides CI/CD pipeline automation.

```bash
# Using Docker (easiest)
docker run -d -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  jenkins/jenkins:lts
```

Access Jenkins: http://localhost:8080

### Step 2: Configure Jenkins

1. **Install Required Plugins:**
   - Docker Pipeline
   - Git
   - Credentials Binding

2. **Configure Docker Credentials:**
   - Go to: Manage Jenkins → Credentials
   - Add Docker registry credentials (if using private registry)
   - ID: `docker-credentials`

3. **Create Pipeline Job:**
   - New Item → Pipeline
   - Pipeline definition: Pipeline script from SCM
   - SCM: Git
   - Repository URL: `https://github.com/aorontryintomakeitinlife/moviemate.git`
   - Script Path: `Jenkinsfile`

### Step 3: Configure Jenkinsfile

Update `Jenkinsfile` with your Docker registry:
```groovy
DOCKER_REGISTRY = 'your-registry.com'  // Change this
```

**Why each stage?**

1. **Checkout**: Gets latest code from GitHub
2. **Build Backend**: Creates Docker image with backend code
3. **Build Frontend**: Creates Docker image with frontend code
4. **Test**: Verifies services work before deployment
5. **Push Images**: Stores images in registry for deployment
6. **Deploy**: Updates running containers with new images

---

## Understanding the Files

### Backend Dockerfile

**Why multi-stage isn't needed here?**
- Backend is simple Python app
- Single stage is sufficient
- Python slim image is already small

**Key points:**
- `COPY requirements.txt` first → Docker caches this layer
- If requirements don't change, Docker reuses cached layer
- Saves time on rebuilds

### Frontend Dockerfile

**Why multi-stage build?**
- Stage 1: Needs Node.js to build React app (~300MB)
- Stage 2: Only needs nginx to serve static files (~5MB)
- Final image is 95% smaller!

**Key points:**
- Builder stage: Installs dependencies, builds app
- Production stage: Only copies built files, uses nginx
- Result: Tiny production image, fast deployments

### docker-compose.yml

**Why needed?**
- Orchestrates multiple containers
- Handles networking (containers can talk to each other)
- Manages volumes (database persistence)
- Auto-restart on failure

**Key concepts:**
- `depends_on`: Frontend waits for backend
- `networks`: Containers communicate by service name
- `volumes`: Database persists outside container
- `restart: unless-stopped`: Auto-recovery

### nginx.conf

**Why nginx?**
- Serves static files efficiently
- Handles React Router (client-side routing)
- Proxies API requests to backend
- Caches static assets

**Key features:**
- `try_files`: Serves index.html for all routes (React Router)
- `/api` proxy: Forwards to backend
- Caching: Reduces server load

### Jenkinsfile

**Pipeline stages explained:**

1. **Checkout**: Pulls code from Git
2. **Build**: Creates Docker images
3. **Test**: Verifies everything works
4. **Push**: Stores images in registry
5. **Deploy**: Updates production

**Why build numbers?**
- Tag images with build number
- Can rollback to specific version
- Track what's deployed

---

## Deployment Workflow

### Development Workflow:
```
Developer → Push to GitHub → Jenkins detects change → 
Build → Test → Deploy → Notify team
```

### Why this is better:
1. **Automatic**: No manual steps
2. **Consistent**: Same process every time
3. **Fast**: Deploy in minutes, not hours
4. **Safe**: Tests run before deployment
5. **Traceable**: Know exactly what was deployed

---

## Troubleshooting

### Container won't start:
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Rebuild
docker-compose up --build --force-recreate
```

### Database not persisting:
```bash
# Check volume mount
docker-compose exec backend ls -la /app/data
```

### Jenkins build fails:
- Check Docker is running
- Verify credentials are configured
- Check Jenkins logs

---

## Production Considerations

### Security:
- Use environment variables for secrets
- Don't commit `.env` files
- Use HTTPS in production
- Set up firewall rules

### Scaling:
- Use Docker Swarm or Kubernetes
- Add load balancer
- Use managed database (PostgreSQL)
- Add monitoring (Prometheus, Grafana)

### Monitoring:
- Set up health checks
- Monitor container logs
- Track deployment metrics
- Alert on failures

---

## Summary

**Docker** provides:
- Consistent environments
- Easy deployment
- Isolation between services
- Scalability

**Jenkins** provides:
- Automation
- Deployment history
- Testing before deploy
- Team notifications

Together, they create a robust, automated deployment pipeline that reduces errors and speeds up development cycles.

