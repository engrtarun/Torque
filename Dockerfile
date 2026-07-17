# Use Node 18 as the base image
FROM node:18-bullseye-slim

# Set working directory
WORKDIR /app

# Install basic dependencies including Java for Android builds
RUN apt-get update && apt-get install -y \
    openjdk-17-jdk \
    git \
    curl \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# Copy package.json and package-lock.json
COPY package*.json ./

# Install npm dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Expose Metro bundler port
EXPOSE 8081

# Command to run Metro bundler
CMD ["npm", "run", "start"]
