FROM postgres:17-alpine

RUN apk upgrade --no-cache \
 && apk add --no-cache su-exec \
 && rm /usr/local/bin/gosu \
 && ln -s "$(command -v su-exec)" /usr/local/bin/gosu
