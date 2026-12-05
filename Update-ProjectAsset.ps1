param(
  [Parameter(Mandatory = $true)]
  [string]$Target,

  [Parameter(Mandatory = $true)]
  [string]$Replacement,

  [switch]$KeepReplacement
)

$ErrorActionPreference = "Stop"

$projectRoot = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$targetPath = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $Target))
$replacementPath = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $Replacement))
$projectPrefix = $projectRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar

if (-not $targetPath.StartsWith($projectPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Target must stay inside the project: $targetPath"
}

if (-not (Test-Path -LiteralPath $replacementPath -PathType Leaf)) {
  throw "Replacement file does not exist: $replacementPath"
}

if ($targetPath.Equals($replacementPath, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "Target and replacement must be different files."
}

$relativeTarget = [System.IO.Path]::GetRelativePath($projectRoot, $targetPath)
$previousPath = Join-Path (Join-Path $projectRoot ".previous") $relativeTarget
$previousDirectory = Split-Path -Parent $previousPath
$targetDirectory = Split-Path -Parent $targetPath

New-Item -ItemType Directory -Force -Path $targetDirectory, $previousDirectory | Out-Null

# There are always at most two filesystem copies for a managed asset:
# the stable current path and one previous copy. A new update overwrites the
# old previous copy instead of creating v2/v3/final/final-new filenames.
if (Test-Path -LiteralPath $targetPath -PathType Leaf) {
  Copy-Item -LiteralPath $targetPath -Destination $previousPath -Force
}

Copy-Item -LiteralPath $replacementPath -Destination $targetPath -Force

if (-not $KeepReplacement -and
    $replacementPath.StartsWith($projectPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
  Remove-Item -LiteralPath $replacementPath -Force
}

Write-Host "Current:  $relativeTarget"
if (Test-Path -LiteralPath $previousPath) {
  Write-Host "Previous: $([System.IO.Path]::GetRelativePath($projectRoot, $previousPath))"
}

