FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY src/client/package*.json ./src/client/
COPY src/server/package*.json ./src/server/
RUN npm ci

COPY . .
RUN npx --workspace=src/server prisma generate
RUN npm run build -w src/client

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src/server ./src/server
COPY --from=builder /app/src/client/dist ./src/client/dist

EXPOSE 3000
CMD ["sh", "-c", "npx --workspace=src/server prisma migrate deploy && node src/server/src/index.js"]
