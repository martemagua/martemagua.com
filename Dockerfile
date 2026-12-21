FROM nginx:1.30-alpine
COPY deploy/nginx.conf /etc/nginx/nginx.conf
COPY site /srv/site
# The deploy script passes the commit; /healthz answers with it.
ARG COMMIT=dev
RUN mkdir -p /srv/files /srv/private && printf '{"ok": true, "commit": "%s"}\n' "$COMMIT" > /srv/healthz.json
USER 568:3000
EXPOSE 8080
HEALTHCHECK --interval=60s --timeout=5s CMD wget -qO /dev/null http://127.0.0.1:8080/healthz
ENTRYPOINT ["nginx", "-g", "daemon off;"]
