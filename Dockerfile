FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
RUN addgroup -S biztrack && adduser -S biztrack -G biztrack
COPY --from=builder --chown=biztrack:biztrack /app/.next/standalone ./
COPY --from=builder --chown=biztrack:biztrack /app/.next/static ./.next/static
COPY --from=builder --chown=biztrack:biztrack /app/public ./public
USER biztrack
EXPOSE 3000
CMD ["node", "server.js"]
