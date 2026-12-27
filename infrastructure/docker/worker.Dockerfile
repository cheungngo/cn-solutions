FROM node:20-alpine
WORKDIR /app
COPY . .
CMD ["node", "apps/worker/src/index.mjs"]
