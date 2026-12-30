@echo off
setlocal
cd /d "%~dp0"
call scripts\node.cmd --env-file-if-exists=.env server.js
if errorlevel 1 pause
