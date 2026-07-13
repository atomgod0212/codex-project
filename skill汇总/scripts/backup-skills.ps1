param(
    [string]$Source,
    [string]$Destination,
    [string[]]$ProjectPath,
    [switch]$IncludeSystem
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

if (-not $Source) {
    if ($env:CODEX_HOME) {
        $Source = Join-Path $env:CODEX_HOME "skills"
    } else {
        $Source = Join-Path $HOME ".codex\skills"
    }
}

if (-not $Destination) {
    $Destination = Join-Path $projectRoot "skills"
}

if (-not (Test-Path -LiteralPath $Source)) {
    throw "Skills source not found: $Source"
}

function Get-SkillDescription {
    param([string]$SkillPath)

    $skillFile = Join-Path $SkillPath "SKILL.md"
    if (-not (Test-Path -LiteralPath $skillFile)) {
        return ""
    }

    $content = Get-Content -LiteralPath $skillFile -Raw -Encoding UTF8
    if ($content -match "(?m)^description:\s*(.+)$") {
        return $Matches[1].Trim().Trim('"').Trim("'")
    }

    return ""
}

function Copy-Directory {
    param(
        [string]$From,
        [string]$To
    )

    & robocopy $From $To /MIR /NFL /NDL /NJH /NJS /NC /NS | Out-Null
    if ($LASTEXITCODE -ge 8) {
        throw "robocopy failed from $From to $To with exit code $LASTEXITCODE"
    }
}

function Copy-SkillSet {
    param(
        [string]$Scope,
        [string]$SourceRoot,
        [string]$TargetRoot,
        [string]$ProjectName = ""
    )

    if (-not (Test-Path -LiteralPath $SourceRoot)) {
        return @()
    }

    New-Item -ItemType Directory -Force -Path $TargetRoot | Out-Null

    $skills = Get-ChildItem -LiteralPath $SourceRoot -Directory -Force |
        Where-Object { $IncludeSystem -or $_.Name -ne ".system" } |
        Sort-Object Name

    $items = @()
    foreach ($skill in $skills) {
        $target = Join-Path $TargetRoot $skill.Name
        if (Test-Path -LiteralPath $target) {
            Remove-Item -LiteralPath $target -Recurse -Force
        }
        Copy-Directory -From $skill.FullName -To $target

        $items += [PSCustomObject]@{
            scope = $Scope
            project = $ProjectName
            name = $skill.Name
            source = $skill.FullName
            backed_up_to = $target
            last_write_time = $skill.LastWriteTime.ToString("s")
            description = Get-SkillDescription -SkillPath $skill.FullName
        }
    }

    return $items
}

$manifest = @()
$manifest += Copy-SkillSet -Scope "global" -SourceRoot $Source -TargetRoot $Destination

if ($ProjectPath) {
    $projectBackupRoot = Join-Path $projectRoot "project-skills"
    foreach ($path in $ProjectPath) {
        $resolvedProject = Resolve-Path -LiteralPath $path -ErrorAction Stop
        $projectName = Split-Path -Leaf $resolvedProject.Path
        $projectSkillSource = Join-Path $resolvedProject.Path ".agents\skills"
        $projectSkillTarget = Join-Path $projectBackupRoot $projectName

        if (Test-Path -LiteralPath $projectSkillSource) {
            $manifest += Copy-SkillSet -Scope "project" -SourceRoot $projectSkillSource -TargetRoot $projectSkillTarget -ProjectName $projectName
        } else {
            Write-Host "No project skills found: $projectSkillSource"
        }
    }
}

$manifestJson = Join-Path $projectRoot "manifest.json"
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $manifestJson -Encoding UTF8

$manifestMd = Join-Path $projectRoot "manifest.md"
$lines = @()
$lines += "# Codex Skills Manifest"
$lines += ""
$lines += "Generated: $(Get-Date -Format s)"
$lines += ""
$lines += "| # | Scope | Project | Skill | Last Updated | Description |"
$lines += "|---:|-------|---------|-------|--------------|-------------|"
$index = 1
foreach ($item in $manifest) {
    $desc = ($item.description -replace "\|", "\|")
    $project = if ($item.project) { $item.project } else { "" }
    $lines += "| $index | $($item.scope) | $project | ``$($item.name)`` | $($item.last_write_time) | $desc |"
    $index++
}
$lines | Set-Content -LiteralPath $manifestMd -Encoding UTF8

Write-Host "Backed up $($manifest.Count) skills into $projectRoot"
Write-Host "Manifest written to $manifestJson and $manifestMd"
