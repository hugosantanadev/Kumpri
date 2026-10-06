# syntax=docker/dockerfile:1
# Site de divulgação sozinho, servido pelo Nginx (usado pelo docker-compose.yml). O contexto do build é a raiz
# do repositório, porque o site usa a arte de shared/.

# ---- build ----
FROM node:24-alpine AS build
WORKDIR /build
COPY shared/ shared/
COPY site/package.json site/package-lock.json site/
RUN --mount=type=cache,target=/root/.npm cd site && npm ci
COPY site/ site/
RUN cd site && npm run build

# ---- runtime ----
FROM nginx:stable-alpine
COPY site/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/site/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD wget -q --spider http://127.0.0.1/ || exit 1
