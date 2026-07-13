param(
    [string]$Source,
    [string]$Destination,
    [string]$ProjectName,
    [string]$ProjectDestination,
    [switch]$InstallProjectSkills,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

if (-not $Source) {
    $Source = Join-Path $projectRoot "skills"
}

if (-not $Destination) {
    if ($env:CODEX_HOME) {
        $Destination = Join-Path $env:CODEX_HOME "skills"
    } else {
        $Destination = Join-Path $HOME ".codex\skills"
    }
}

if (-not (Test-Path -LiteralPath $Source)) {
    throw "Backup source not found: $Source"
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

function Install-SkillSet {
    param(
        [string]$SourceRoot,
        [string]$TargetRoot
    )

    if (-not (Test-Path -LiteralPath $SourceRoot)) {
        throw "Backup source not found: $SourceRoot"
    }

    New-Item -ItemType Directory -Force -Path $TargetRoot | Out-Null

    $skills = Get-ChildItem -LiteralPath $SourceRoot -Directory -Force | Sort-Object Name
    $result = [PSCustomObject]@{ Installed = 0; Skipped = 0 }

    foreach ($skill in $skills) {
        $target = Join-Path $TargetRoot $skill.Name

        if (Test-Path -LiteralPath $target) {
            if (-not $Force) {
                Write-Host "Skip existing skill: $($skill.Name)"
                $result.Skipped++
                continue
            }

            $backupName = "$($skill.Name).backup.$(Get-Date -Format yyyyMMddHHmmss)"
            $backupPath = Join-Path $TargetRoot $backupName
            Move-Item -LiteralPath $target -Destination $backupPath
            Write-Host "Existing skill moved to: $backupPath"
        }

        Copy-Directory -From $skill.FullName -To $target
        Write-Host "Installed skill: $($skill.Name)"
        $result.Installed++
    }

    return $result
}

$globalResult = Install-SkillSet -SourceRoot $Source -TargetRoot $Destination
Write-Host "Global installed: $($globalResult.Installed); skipped: $($globalResult.Skipped)"

if ($InstallProjectSkills) {
    $projectBackupRoot = Join-Path $projectRoot "project-skills"
    if (-not $ProjectName) {
        $projectDirs = Get-ChildItem -LiteralPath $projectBackupRoot -Directory -ErrorAction SilentlyContinue | Sort-Object Name
        if ($projectDirs.Count -eq 1) {
            $ProjectName = $projectDirs[0].Name
        } elseif ($projectDirs.Count -gt 1) {
            throw "Multiple project skill backups found. Pass -ProjectName with one of: $($projectDirs.Name -join ', ')"
        } else {
            throw "No project skill backups found."
        }
    }

    if (-not $ProjectDestination) {
        $ProjectDestination = Join-Path (Get-Location) ".agents\skills"
    } else {
        $ProjectDestination = Join-Path $ProjectDestination ".agents\skills"
    }

    $projectSource = Join-Path $projectBackupRoot $ProjectName
    $projectResult = Install-SkillSet -SourceRoot $projectSource -TargetRoot $ProjectDestination
    Write-Host "Project installed: $($projectResult.Installed); skipped: $($projectResult.Skipped)"
}

Write-Host "Restart Codex to pick up restored skills."
