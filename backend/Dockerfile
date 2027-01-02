
# Build stage
FROM node:24-bookworm-slim AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

# Production stage
FROM node:24-bookworm-slim AS builder

WORKDIR /app

RUN npm install -g npm@11.6.2

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM node:24-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production

RUN npm install -g npm@11.6.2

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]