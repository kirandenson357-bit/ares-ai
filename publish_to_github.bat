@echo off
setlocal enabledelayedexpansion

echo ################################################
echo #      ARES AI - GITHUB PUBLISHER              #
echo ################################################
echo.

:: Check for Git installation
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed on your computer!
    echo Please download and install it from: https://git-scm.com/download/win
    echo After installing, restart this script.
    pause
    exit /b
)

:: Get Repository URL
echo Please go to your GitHub repository page and copy the URL.
echo It should look like: https://github.com/your-username/ares-ai.git
echo.
set /p repo_url="Paste your GitHub Repository URL here: "

if "%repo_url%"=="" (
    echo [ERROR] No URL provided.
    pause
    exit /b
)

echo.
echo [1/4] Initializing local Git repository...
git init

echo [2/4] Adding files...
git add .

echo [3/4] Creating initial snapshot (commit)...
git commit -m "Initial commit: Ares AI v1.0.0"

echo [4/4] Connecting to GitHub and pushing...
git remote add origin %repo_url%
git branch -M main
git push -u origin main

echo.
echo ################################################
echo #   SUCCESS! Refresh your GitHub page now.     #
echo ################################################
pause
