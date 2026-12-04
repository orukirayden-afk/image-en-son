@echo off
cd /d "%~dp0"
where npm >/dev/null 2>/dev/null || (echo Installez d abord Node.js depuis nodejs.org puis relancez ce fichier. & pause & exit /b 1)
call npm install || goto erreur
call npm run build:win || goto erreur
echo Termine : ImageEnSon.exe est dans le dossier dist
explorer dist
pause
exit /b 0
:erreur
echo La construction a echoue. Copiez le message ci-dessus.
pause
