FROM node:20-alpine
WORKDIR /app
COPY . .
RUN node scripts/build.mjs
EXPOSE 3000
CMD ["node", "apps/api/src/main.mjs"]
