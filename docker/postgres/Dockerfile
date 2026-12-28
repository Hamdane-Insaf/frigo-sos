FROM postgres:17-alpine

# Correctifs Alpine, puis suppression de gosu
RUN apk upgrade --no-cache \
 && apk add --no-cache su-exec \
 && rm /usr/local/bin/gosu

# Lien dans une couche separee pour que la suppression reste visible
RUN ln -s "$(command -v su-exec)" /usr/local/bin/gosu
