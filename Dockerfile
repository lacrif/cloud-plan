# Image du site : build Vite, puis service statique par nginx (port 8080, sans root).
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Données de démonstration chargées par le site.
RUN npm run sample && npm run build

FROM nginxinc/nginx-unprivileged:1.31-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
