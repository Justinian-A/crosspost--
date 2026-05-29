Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CrossPost 修复和启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/4] 清理旧的构建文件..." -ForegroundColor Yellow
if (Test-Path "out") { Remove-Item -Recurse -Force "out" }
if (Test-Path "dist") { Remove-Item -Recurse -Force "dist" }
Write-Host "完成" -ForegroundColor Green

Write-Host ""
Write-Host "[2/4] 重新安装依赖..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "依赖安装失败！" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}
Write-Host "完成" -ForegroundColor Green

Write-Host ""
Write-Host "[3/4] 重新安装Electron..." -ForegroundColor Yellow
if (Test-Path "node_modules\electron") { Remove-Item -Recurse -Force "node_modules\electron" }
npm install electron
if ($LASTEXITCODE -ne 0) {
    Write-Host "Electron安装失败！" -ForegroundColor Red
    Read-Host "按回车键退出"
    exit 1
}
Write-Host "完成" -ForegroundColor Green

Write-Host ""
Write-Host "[4/4] 启动应用..." -ForegroundColor Yellow
Write-Host "如果应用启动成功，会自动打开窗口" -ForegroundColor Cyan
Write-Host "按 Ctrl+C 可以停止应用" -ForegroundColor Cyan
Write-Host ""
npm run dev
