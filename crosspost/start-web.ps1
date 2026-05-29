Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CrossPost Web版本启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/2] 安装依赖..." -ForegroundColor Yellow
npm install --no-save vite @vitejs/plugin-react
Write-Host "完成" -ForegroundColor Green

Write-Host ""
Write-Host "[2/2] 启动Web版本..." -ForegroundColor Yellow
Write-Host "应用将在浏览器中打开 http://localhost:3000" -ForegroundColor Cyan
Write-Host "按 Ctrl+C 可以停止服务" -ForegroundColor Cyan
Write-Host ""
npx vite --config vite.config.ts
