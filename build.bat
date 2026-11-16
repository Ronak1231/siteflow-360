@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title SiteFlow 360 - build

echo ============================================
echo   SiteFlow 360 - build .exe and installer
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 goto nonode
where npm >nul 2>nul
if errorlevel 1 goto nonode

if not exist "node_modules\electron" (
  echo [1/3] Installing dependencies, first run only, needs internet ...
  call npm install
  if errorlevel 1 goto fail
) else (
  echo [1/3] Dependencies already installed.
)

echo.
echo [2/3] Packaging SiteFlow360.exe ...
call npm run package
if errorlevel 1 goto fail

echo.
echo [3/3] Building the Windows installer with Inno Setup ...
set "ISCC="
if exist "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if exist "%ProgramFiles%\Inno Setup 6\ISCC.exe" set "ISCC=%ProgramFiles%\Inno Setup 6\ISCC.exe"
if exist "%LocalAppData%\Programs\Inno Setup 6\ISCC.exe" set "ISCC=%LocalAppData%\Programs\Inno Setup 6\ISCC.exe"

if not defined ISCC goto noinno
"%ISCC%" "installer\siteflow360.iss"
if errorlevel 1 goto fail

echo.
echo ============================================
echo   DONE
echo   App folder : dist\SiteFlow360-win32-x64\SiteFlow360.exe
echo   Installer  : installer-output\SiteFlow360-Setup-1.1.0.exe
echo ============================================
goto end

:noinno
echo.
echo Inno Setup 6 was not found, so the installer was skipped.
echo Install it from https://jrsoftware.org/isdl.php and run build.bat again,
echo or open installer\siteflow360.iss in Inno Setup and press Compile.
echo.
echo The app itself is ready: dist\SiteFlow360-win32-x64\SiteFlow360.exe
goto end

:nonode
echo Node.js was not found. Install the LTS version from https://nodejs.org and run build.bat again.
goto fail

:fail
echo.
echo BUILD FAILED. See the messages above.
endlocal
pause
exit /b 1

:end
endlocal
pause
exit /b 0
