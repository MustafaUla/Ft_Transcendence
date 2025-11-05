#!/bin/sh

mkdir -p /etc/nginx/ssl

if [ ! -f /etc/nginx/ssl/nginx.crt ]; then
  echo "📜 Self-signed SSL sertifikası oluşturuluyor..."
  openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/nginx.key \
    -out /etc/nginx/ssl/nginx.crt \
    -subj "/C=TR/ST=Kocaeli/L=Mula/O=Dis/CN=localhost"
else
  echo "✅ SSL sertifikası zaten mevcut, oluşturulmadı."
fi


if [ ! -f /etc/nginx/ssl/dhparam.pem ]; then
  echo "🔐 DH Parametre dosyası oluşturuluyor (bu işlem zaman alabilir)..."
  openssl dhparam -out /etc/nginx/ssl/dhparam.pem 2048
else
  echo "✅ DH Parametre dosyası zaten mevcut, oluşturulmadı."
fi

exec "$@"