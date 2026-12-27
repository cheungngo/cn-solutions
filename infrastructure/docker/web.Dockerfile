FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN node scripts/build.mjs

FROM nginx:1.27-alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
