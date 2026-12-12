FROM caddy:2-alpine
COPY index.html ads.txt /srv/
COPY Caddyfile /etc/caddy/Caddyfile
RUN mkdir -p /data/caddy /config/caddy && chown -R 1000:1000 /data /config && chmod 644 /srv/index.html /srv/ads.txt
USER 1000:1000
EXPOSE 8080 8443
CMD ["caddy","run","--config","/etc/caddy/Caddyfile","--adapter","caddyfile"]
