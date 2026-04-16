# Production Dockerfile for Turtlee.Ai
FROM node:20-slim AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-slim
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/src/server ./src/server
COPY --from=builder /app/src/shared ./src/shared
RUN npm install --production
RUN npm install -g tsx

ENV NODE_ENV=production
EXPOSE 3000

CMD ["tsx", "server.ts"]
