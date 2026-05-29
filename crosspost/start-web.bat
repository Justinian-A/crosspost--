@echo off
echo ========================================
echo CrossPost Web版本启动脚本
echo ========================================
echo.

echo [1/2] 安装依赖...
call npm install --no-save vite @vitejs/plugin-react
echo 完成

echo.
echo [2/2] 启动Web版本...
echo 应用将在浏览器中打开 http://localhost:3000
echo 按 Ctrl+C 可以停止服务
echo.
call npx vite --config vite.config.ts
