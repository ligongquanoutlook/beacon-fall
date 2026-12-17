@echo off
chcp 65001 >nul
setlocal
node "%~dp0游戏项目\resume.cjs"
if /i "%~1"=="--check" exit /b %errorlevel%
if errorlevel 1 (
 echo 请回到以前玩游戏的浏览器，打开原游戏地址并导出存档。
 pause
 exit /b 1
)
echo 若默认浏览器中显示 0 关，请用原来玩游戏的浏览器打开下方地址。
echo http://127.0.0.1:49715/play?v=19.3#archive
start "" "http://127.0.0.1:49715/play?v=19.3#archive"
pause
