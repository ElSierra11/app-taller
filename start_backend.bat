@echo off
echo Iniciando backend Django...
cd /d "%~dp0backend"
call venv\Scripts\activate
python manage.py runserver 8000
