# Etap 1: zależności. better-sqlite3 ma w paczce gotowe binarki dla Alpine;
# --ignore-scripts pilnuje, żeby npm nie próbował go kompilować (w obrazie nie ma kompilatora).
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund \
 && cd node_modules/better-sqlite3 && rm -rf deps src prebuilds/darwin-* prebuilds/win32-*

# Etap 2: mały obraz uruchomieniowy
FROM node:24-alpine
ENV NODE_ENV=production DATA_DIR=/app/data CONFIG_DIR=/app/config NODE_OPTIONS=--max-old-space-size=160
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY scripts ./scripts
COPY public ./public
COPY config ./config
RUN mkdir -p data && chown node:node data
USER node
VOLUME /app/data
EXPOSE 3000
HEALTHCHECK --interval=2m --timeout=5s --start-period=20s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
