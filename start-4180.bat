@echo off
setlocal
pushd "%~dp0" || exit /b 1

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js 20 or later is required.
  pause
  popd
  exit /b 1
)

echo Starting Huimian Avatar Studio at http://127.0.0.1:4180/
echo Keep this window open while using the studio.
echo.

node scripts\serve.js --port=4180
set "STUDIO_EXIT_CODE=%ERRORLEVEL%"
if not "%STUDIO_EXIT_CODE%"=="0" (
  echo.
  echo Startup failed. Check that Node.js is installed and port 4180 is available.
  pause
)
popd
exit /b %STUDIO_EXIT_CODE%
