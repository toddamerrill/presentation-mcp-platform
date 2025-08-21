FROM node:18-alpine

WORKDIR /app

# Install system dependencies for canvas
RUN apk add --no-cache \
    python3 \
    g++ \
    make \
    cairo-dev \
    pango-dev \
    jpeg-dev \
    giflib-dev

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Expose port
EXPOSE 8082

# Start the application
CMD ["node", "src/server.js"]
