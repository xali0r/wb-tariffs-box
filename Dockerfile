# --- deps stage ---
FROM node:20-bookworm-slim AS deps
WORKDIR /app

# инструменты сборки для нативных модулей (pg и т.п.)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# если нет package-lock.json — используем обычный install
COPY package.json ./
RUN npm install

# исходники
COPY tsconfig.json ./
COPY knexfile.cjs ./
COPY src ./src
COPY src/db/migrations ./migrations

# --- runtime stage ---
FROM node:20-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# переносим зависимости и исходники
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/tsconfig.json ./tsconfig.json
COPY --from=deps /app/knexfile.cjs ./knexfile.cjs
COPY --from=deps /app/src ./src
COPY --from=deps /app/migrations ./migrations
COPY package.json ./

EXPOSE 3000
