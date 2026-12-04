@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0" || exit /b 1
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)" >nul 2>nul
if errorlevel 1 (
  echo 请先安装 Node.js 20 或更新版本，然后重新打开此文件。
  popd
  pause
  exit /b 1
)
node "scripts/install-windows.mjs"
set "collector_result=%errorlevel%"
popd
pause
exit /b %collector_result%
