FROM node:24-alpine AS web-build
WORKDIR /src
COPY ./package.json ./package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY ./ ./
RUN npm run build

FROM nginx:alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /src/dist/ /usr/share/nginx/html/
