FROM python:3.11-slim

# Set workdir
WORKDIR /app

# Copy project files
COPY . /app

# Install dependencies
RUN pip install --no-cache-dir -r backend/requirements.txt

# Install curl for healthchecks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Ensure entrypoint is executable
RUN chmod +x /app/backend/entrypoint.sh || true

EXPOSE 5000

WORKDIR /app/backend

CMD ["./entrypoint.sh"]
