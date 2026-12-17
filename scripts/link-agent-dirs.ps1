# 将 .claude / .cursor 联结到 .agents，内容只需维护 .agents/
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$agents = Join-Path $root '.agents'

if (-not (Test-Path $agents)) {
  throw ".agents 目录不存在: $agents"
}

foreach ($name in '.claude', '.cursor') {
  $linkPath = Join-Path $root $name
  if (Test-Path $linkPath) {
    $item = Get-Item -LiteralPath $linkPath -Force
    if ($item.LinkType -eq 'Junction') {
      Remove-Item -LiteralPath $linkPath -Force
    }
    elseif ($item.LinkType) {
      throw "$name 已是其他类型的链接，请手动处理后重试: $($item.LinkType)"
    }
    else {
      throw "$name 是普通目录而非联结，请手动删除或备份后重试"
    }
  }
  New-Item -ItemType Junction -Path $linkPath -Target $agents | Out-Null
  Write-Host "已创建联结: $name -> .agents"
}
