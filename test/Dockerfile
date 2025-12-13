FROM node:18-alpine

LABEL maintainer="Ultimate Testing Suite"
LABEL description="Docker container for Ultimate Testing Suite"

# Install dependencies
RUN apk add --no-cache \
    bash \
    curl \
    git \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    wget

# Install k6
RUN wget -q -O - https://github.com/grafana/k6/releases/download/v0.47.0/k6-v0.47.0-linux-amd64.tar.gz | tar -xz -C /usr/local/bin --strip-components=1 k6-v0.47.0-linux-amd64/k6

# Set working directory
WORKDIR /app

# Copy test files
COPY . /app/

# Install Node.js dependencies
RUN npm install --no-save axios glob fs-extra

# Install Playwright and browsers
RUN npm install --no-save @playwright/test && \
    npx playwright install --with-deps chromium

# Expose ports
EXPOSE 1001 1051 3001

# Default command
CMD ["bash"]

