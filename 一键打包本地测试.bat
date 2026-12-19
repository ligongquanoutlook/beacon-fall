@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if exist "setTimeout(resolve" del /f /q "setTimeout(resolve" >nul 2>&1
if exist "{" del /f /q "{" >nul 2>&1
echo ==================================================
echo   雾港尸潮 - 本地一键打包测试 (V19.5)
echo ==================================================
echo.
where node >nul 2>&1
if errorlevel 1 (
 echo [错误] 未检测到 Node.js，请先安装 Node.js 后重试。
 pause
 exit /b 1
)
echo [1/4] 正在构建离线单文件 HTML...
pushd "%~dp0游戏项目"
node "构建.cjs"
if errorlevel 1 (
 popd
 echo [错误] 构建.cjs 执行失败，请查看上方报错。
 pause
 exit /b 1
)
echo.
echo [2/4] 正在编译 Windows 桌面客户端 EXE...
node "桌面\打包.cjs"
if errorlevel 1 (
 popd
 echo [错误] 桌面\打包.cjs 编译失败，请查看上方报错。
 pause
 exit /b 1
)
popd
echo.
echo [3/4] 正在同步新版程序与运行库到根目录（完整保留存档）...
copy /y "%~dp0游戏项目\桌面\输出\雾港尸潮.exe" "%~dp0雾港尸潮.exe" >nul
if errorlevel 1 (
 echo [错误] 覆盖「雾港尸潮.exe」失败，请先关闭正在运行的游戏窗口后再双击本脚本。
 pause
 exit /b 1
)
if not exist "%~dp0运行库" mkdir "%~dp0运行库"
xcopy /e /i /y /q "%~dp0游戏项目\桌面\输出\运行库\*" "%~dp0运行库\" >nul
if errorlevel 1 (
 echo [错误] 同步「运行库」失败，请关闭游戏后重试。
 pause
 exit /b 1
)
echo.
echo [4/4] 打包成功！正在启动新版「雾港尸潮.exe」...
start "" /d "%~dp0" "%~dp0雾港尸潮.exe"
timeout /t 2 /nobreak >nul
exit /b 0
