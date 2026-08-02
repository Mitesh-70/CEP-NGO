FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl
RUN npm i -g pnpm@9
COPY package.json pnpm-lock.yaml ./
RUN pnpm config set ignore-scripts false && pnpm install --frozen-lockfile
COPY . .
RUN npx prisma generate && pnpm build

FROM node:22-slim
WORKDIR /app
RUN apt-get update -y && apt-get install -y openssl
RUN npm i -g pnpm@9
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./
COPY package.json ./
EXPOSE 4000
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node dist/main"]