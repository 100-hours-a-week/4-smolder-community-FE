# 1. 빌드 스테이지
FROM node:22-alpine3.24 AS builder
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev
COPY . .

# 2. 실행 스테이지
FROM node:22-alpine3.24
WORKDIR /app
RUN addgroup -S smolder && adduser -S smolder -G smolder
COPY --from=builder --chown=smolder:smolder /app ./

USER smolder

ENTRYPOINT ["npm", "start"]