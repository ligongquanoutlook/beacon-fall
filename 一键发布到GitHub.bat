@echo off
chcp 65001 >nul
setlocal DisableDelayedExpansion
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo [ERROR] Node.js not found. Please install Node.js: https://nodejs.org/
 pause
 exit /b 1
)
where git >nul 2>&1
if errorlevel 1 (
 echo [ERROR] Git not found. Please install Git for Windows: https://git-scm.com/download/win
 pause
 exit /b 1
)
node -e "const fs=require('fs'),p=require('path');function find(d,n){let items;try{items=fs.readdirSync(d,{withFileTypes:true});}catch(x){return;}for(const e of items){const f=p.join(d,e.name);if(e.isFile()){if(e.name.endsWith('GitHub.cjs')){if(fs.existsSync(p.join(d,'release.config.json')))return f;}}else if(e.isDirectory()){if(n!==3){if(e.name[0]!=='.'){const r=find(f,n+1);if(r)return r;}}}}}const f=find(process.cwd(),0);if(!f){console.error('[ERROR] Release script not found.');process.exit(1);}require(f);"
set "EXIT_CODE=%errorlevel%"
echo.
if not "%EXIT_CODE%"=="0" (
 echo [ERROR] Release did not finish. Exit code: %EXIT_CODE%
)
pause
exit /b %EXIT_CODE%
