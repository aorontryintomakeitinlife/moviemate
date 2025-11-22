# Multi-stage build - reduces final image size significantly
# Stage 1: Build the React app
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files - enables dependency caching
# Docker caches this layer, so if package.json doesn't change,
# it reuses cached node_modules instead of reinstalling
COPY package*.json ./

# Install dependencies - creates node_modules
# npm ci is faster and more reliable than npm install for production
RUN npm ci

# Copy source code
COPY . .

# Build the app - creates optimized production bundle
# This creates the dist/ folder with minified, optimized files
RUN npm run build

# Stage 2: Serve with nginx - lightweight web server (only ~5MB)
FROM nginx:alpine

# Copy built files from builder stage
# Only the built files, not node_modules or source code
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 - standard HTTP port
EXPOSE 80

# Nginx starts automatically
# daemon off keeps nginx in foreground so Docker can manage it
CMD ["nginx", "-g", "daemon off;"]

