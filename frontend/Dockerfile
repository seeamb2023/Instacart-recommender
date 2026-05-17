FROM node:18-alpine AS builder
WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Serve with a lightweight static server
FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=builder /app/dist ./dist
RUN apk add --no-cache curl
EXPOSE 5173
CMD ["serve", "-s", "dist", "-l", "5173"]
