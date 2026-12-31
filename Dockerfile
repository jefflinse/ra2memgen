# syntax=docker/dockerfile:1

# Serves the static site. There is no application code to compile: the image
# is nginx plus the five site files. The listen port comes from $PORT, which
# the platform injects (Railway, Fly, Cloud Run, ...); the ENV default here
# covers a plain `docker run` with no -e PORT.

FROM nginx:alpine

# The stock default.conf listens on port 80; the rendered template supplies
# the only server block.
RUN rm -f /etc/nginx/conf.d/default.conf

ENV PORT=8080

COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html styles.css templates.js audio.js app.js /usr/share/nginx/html/

# Informational only; the real port is decided at runtime by $PORT.
EXPOSE 8080