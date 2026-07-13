param(
    [string]$Output
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$dist = Join-Path $projectRoot "dist"
New-Item -ItemType Directory -Force -Path $dist | Out-Null

if (-not $Output) {
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $Output = Join-Path $dist "codex-skills-backup-$stamp.zip"
}

$items = @(
    Join-Path $projectRoot "AGENTS.md"
    Join-Path $projectRoot "README.md"
    Join-Path $projectRoot "manifest.json"
    Join-Path $projectRoot "manifest.md"
    Join-Path $projectRoot "skills"
    Join-Path $projectRoot "project-skills"
    Join-Path $projectRoot "scripts"
) | Where-Object { Test-Path -LiteralPath $_ }

if ($items.Count -eq 0) {
    throw "Nothing to package."
}

if (Test-Path -LiteralPath $Output) {
    Remove-Item -LiteralPath $Output -Force
}

Compress-Archive -LiteralPath $items -DestinationPath $Output
Write-Host "Package created: $Output"
