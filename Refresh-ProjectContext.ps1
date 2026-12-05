[CmdletBinding()]
param()

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $projectRoot

Write-Host "Dreaming Now 项目同步刷新"
Write-Host "项目：$projectRoot"
Write-Host "时间：$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')"

$requiredFiles = @(
  'AGENTS.md',
  'docs/CURRENT_VERSION.md',
  'docs/PROJECT_HANDOFF.md',
  'docs/SYNC_PROTOCOL.md',
  'docs/sync/INTEGRATION_STATUS.md',
  'modules/program/STATUS.md',
  'modules/art/STATUS.md',
  'modules/dialogue/STATUS.md',
  'modules/ui/STATUS.md'
)

Write-Host "`n必须重新读取的同步文件："
foreach ($relativePath in $requiredFiles) {
  $absolutePath = Join-Path $projectRoot $relativePath
  if (Test-Path -LiteralPath $absolutePath) {
    $item = Get-Item -LiteralPath $absolutePath
    Write-Host ("  {0}  {1}" -f $item.LastWriteTime.ToString('yyyy-MM-dd HH:mm:ss'), $relativePath)
  } else {
    Write-Warning "缺少：$relativePath"
  }
}

Write-Host "`n页面入口检查："
$pagePath = Join-Path $projectRoot 'app/page.tsx'
if ((Get-Content -LiteralPath $pagePath -Raw) -match 'modules/ui/GameApp') {
  Write-Host '  正常：app/page.tsx 指向 modules/ui/GameApp.tsx'
} else {
  Write-Warning 'app/page.tsx 未指向 modules/ui/GameApp.tsx，请先停止修改并检查。'
}

Write-Host "`n开放的跨模块请求："
$requestFiles = Get-ChildItem -LiteralPath (Join-Path $projectRoot 'docs/sync/requests') -File -Filter '*.md' -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -ne 'README.md' -and (Get-Content -LiteralPath $_.FullName -Raw) -notmatch '(?im)^\s*(状态|status)\s*[:：]\s*(resolved|已完成|完成)' }
if ($requestFiles) {
  $requestFiles | Sort-Object Name | ForEach-Object { Write-Host "  $($_.Name)" }
} else {
  Write-Host '  无'
}

Write-Host "`n当前未提交变更："
$gitOutput = & git -C $projectRoot status --short
if ($LASTEXITCODE -eq 0 -and $gitOutput) {
  Write-Host "  共 $($gitOutput.Count) 项；以下显示前 40 项："
  $gitOutput | Select-Object -First 40 | ForEach-Object { Write-Host "  $_" }
  if ($gitOutput.Count -gt 40) {
    Write-Host "  ……其余 $($gitOutput.Count - 40) 项请直接运行 git status --short 查看。"
  }
} elseif ($LASTEXITCODE -eq 0) {
  Write-Host '  无'
} else {
  Write-Warning '无法读取 Git 状态。'
}

Write-Host "`n刷新完成：继续工作前请打开上面列出的状态文件和本次涉及的源码。"
