FROM alpine:3.20

RUN apk add --no-cache openssl bash nginx

COPY ./tools/setup.sh /setup.sh

RUN chmod +x /setup.sh

COPY nginx.conf /etc/nginx/nginx.conf

ENTRYPOINT ["/setup.sh"]

CMD ["nginx", "-g", "daemon off;"]