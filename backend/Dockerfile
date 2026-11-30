FROM node:22-alpine AS development
RUN apk add --no-cache openssl vips
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
CMD ["sh","-c","npx prisma migrate deploy && npm run dev"]

FROM node:22-alpine AS build
RUN apk add --no-cache openssl vips
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm test

FROM node:22-alpine AS production
RUN apk add --no-cache openssl vips
WORKDIR /app
COPY package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
CMD ["sh","-c","npx prisma migrate deploy && node dist/index.js"]
