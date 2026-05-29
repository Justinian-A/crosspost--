@echo off
echo ========================================
echo CrossPost 修复和启动脚本
echo ========================================
echo.

echo [1/4] 清理旧的构建文件...
if exist out rmdir /s /q out
if exist dist rmdir /s /q dist
echo 完成

echo.
echo [2/4] 重新安装依赖...
call npm install
if errorlevel 1 (
    echo 依赖安装失败！
    pause
    exit /b 1
)
echo 完成

echo.
echo [3/4] 重新安装Electron...
if exist node_modules\electron rmdir /s /q node_modules\electron
call npm install electron
if errorlevel 1 (
    echo Electron安装失败！
    pause
    exit /b 1
)
echo 完成

echo.
echo [4/4] 启动应用...
echo 如果应用启动成功，会自动打开窗口
echo 按 Ctrl+C 可以停止应用
echo.
call npm run dev
