FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine
ENV API_UPSTREAM=backend:3000 \
    DNS_RESOLVER=127.0.0.11 \
    KEYCLOAK_URL=http://localhost:8280 \
    KEYCLOAK_REALM=seanard-portfolio \
    KEYCLOAK_CLIENT_ID=kanban-web
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s CMD wget -qO- http://127.0.0.1:8080/config.json || exit 1
