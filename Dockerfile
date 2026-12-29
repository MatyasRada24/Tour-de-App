FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev && rm -rf .next/cache

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DATABASE_PATH=/app/data/app.db
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
# Aplikace neběží jako root, složka s databází proto musí patřit uživateli node.
RUN mkdir data && chown node:node data .next
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
