@echo off
setlocal
set "NODE_PATH_FALLBACK=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
where.exe node.exe >nul 2>nul
if not errorlevel 1 (
  node.exe %*
  exit /b
)
if exist "%NODE_PATH_FALLBACK%" (
  "%NODE_PATH_FALLBACK%" %*
  exit /b
)
echo Node.js 24 LTS kurun ve proje klasorunde npm ci komutunu calistirin.
exit /b 1
