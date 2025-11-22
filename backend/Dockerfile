# Use Python 3.10 slim image - smaller size, faster builds
FROM python:3.10-slim

# Set working directory - organizes files in container
WORKDIR /app

# Copy requirements first - Docker caches this layer, speeds up rebuilds
# This means if requirements.txt doesn't change, Docker reuses cached layer
COPY requirements.txt .

# Install dependencies - creates isolated environment
# --no-cache-dir reduces image size by not storing pip cache
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code - done after dependencies for better caching
# If only code changes, dependencies don't need reinstalling
COPY . .

# Create data directory for database persistence
RUN mkdir -p /app/data

# Expose port 8000 - allows external access to FastAPI
EXPOSE 8000

# Run the application - starts the server when container starts
# --host 0.0.0.0 allows connections from outside container
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

