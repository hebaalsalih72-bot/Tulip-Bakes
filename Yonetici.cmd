@echo off
setlocal
cd /d "%~dp0"
call scripts\node.cmd --env-file-if-exists=.env scripts/admin.js %*
pause
