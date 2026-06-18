#!/usr/bin/env bash
# build.sh — Script de build que Render ejecuta antes de iniciar el servidor.
# Render lo ejecuta con: bash build.sh

set -o errexit   # Salir si algún comando falla

pip install -r requirements.txt

python manage.py collectstatic --no-input
python manage.py migrate
