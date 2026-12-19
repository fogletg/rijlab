FROM node:24-alpine AS builder
WORKDIR /work
COPY src/ src/
COPY index.html Caddyfile headers.cjs audit.cjs test-coach.cjs build.cjs guides.cjs test-guides.cjs guides.css ./
ARG PUBLIC_ORIGIN=https://freedrivingtheory.nl
RUN node build.cjs --site && node guides.cjs && node test-coach.cjs && mv site/Caddyfile Caddyfile

FROM node:24-alpine AS reports
WORKDIR /app
COPY --from=builder /work/data/ data/
COPY reports.cjs ./
RUN mkdir -m 700 /inbox && chown node:node /inbox
USER node
CMD ["node","reports.cjs"]

FROM caddy:2-alpine
COPY --from=builder /work/site/ /srv/
COPY ads.txt /srv/
COPY --from=builder /work/Caddyfile /etc/caddy/Caddyfile
RUN mkdir -p /data/caddy /config/caddy && chown -R 1000:1000 /data /config && chmod 644 /srv/index.html /srv/ads.txt
USER 1000:1000
EXPOSE 8080 8443
CMD ["caddy","run","--config","/etc/caddy/Caddyfile","--adapter","caddyfile"]
