FROM node:24-alpine AS builder
WORKDIR /work
COPY src/ src/
COPY index.html Caddyfile headers.cjs build.cjs guides.cjs test-guides.cjs guides.css ./
ARG PUBLIC_ORIGIN=https://freedrivingtheory.nl
ARG PROGRESS_FLAG=""
RUN node build.cjs --site ${PROGRESS_FLAG} && node guides.cjs && mv site/Caddyfile Caddyfile

FROM node:24-alpine AS progress
RUN mkdir /data && chown node:node /data
COPY sync.cjs /sync.cjs
USER node
CMD ["node","/sync.cjs"]

FROM caddy:2-alpine
COPY --from=builder /work/site/ /srv/
COPY ads.txt /srv/
COPY --from=builder /work/Caddyfile /etc/caddy/Caddyfile
RUN mkdir -p /data/caddy /config/caddy && chown -R 1000:1000 /data /config && chmod 644 /srv/index.html /srv/ads.txt
USER 1000:1000
EXPOSE 8080 8443
CMD ["caddy","run","--config","/etc/caddy/Caddyfile","--adapter","caddyfile"]
