FROM node:24-alpine AS build
WORKDIR /app
RUN apk add --no-cache python3 make g++
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm config set ignore-scripts false && pnpm install --frozen-lockfile
COPY . .
RUN npx prisma generate && pnpm build

FROM node:24-alpine
WORKDIR /app
RUN corepack enable
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./
COPY package.json ./
EXPOSE 4000
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node dist/main"]