#!/bin/bash

echo "🚀 Setting up Presentation MCP Platform..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is available
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available. Please ensure you have Docker with Compose support."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
DB_USER=mcp_user
DB_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)
OAUTH_CLIENT_ID=your-client-id
OAUTH_CLIENT_SECRET=your-client-secret
INTERNAL_API_KEY=$(openssl rand -base64 32)
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=presentations
CHART_SERVICE_API_KEY=$(openssl rand -base64 32)
AUTH_BASE_URL=http://localhost:8080
EOF
    echo "✅ .env file created with secure defaults"
    echo "⚠️  Please update OAUTH_CLIENT_ID and OAUTH_CLIENT_SECRET in .env"
else
    echo "✅ .env file already exists"
fi

# Add MinIO to docker-compose.yml for S3 storage
if ! grep -q "minio:" docker-compose.yml; then
    echo "📦 Adding MinIO service to docker-compose.yml..."
    cat >> docker-compose.yml << EOF

  minio:
    image: minio/minio:latest
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data

volumes:
  minio_data:
EOF
fi

# Build Docker images
echo "🔨 Building Docker images..."
docker compose build

# Start services
echo "🚀 Starting services..."
docker compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Create MinIO bucket
echo "🪣 Creating MinIO bucket..."
docker compose exec minio mc alias set myminio http://localhost:9000 minioadmin minioadmin
docker compose exec minio mc mb myminio/presentations --ignore-existing

# Check service status
echo "📊 Checking service status..."
docker compose ps

echo "
✅ Setup complete!

Services are running at:
- Gateway: http://localhost:8080
- Presentation Service: http://localhost:8081
- Infographic Service: http://localhost:8082
- MinIO Console: http://localhost:9001 (user: minioadmin, pass: minioadmin)

Next steps:
1. Update OAUTH_CLIENT_ID and OAUTH_CLIENT_SECRET in .env
2. Configure Claude Desktop with the MCP client
3. Test the integration with 'Create a presentation about [topic]'

To view logs: docker compose logs -f
To stop services: docker compose down
"
