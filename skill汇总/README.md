# Codex Skills Backup

这个项目用于备份和恢复你在 Codex 中安装过的全局 skills，以及项目内 `.agents/skills/` 里的项目级 skills。

默认备份来源：

```powershell
$env:CODEX_HOME\skills
```

如果没有设置 `CODEX_HOME`，则使用：

```powershell
$HOME\.codex\skills
```

项目级 skills 来源：

```powershell
<项目目录>\.agents\skills
```

## 目录说明

- `skills/`：已备份的全局 skill 文件夹
- `project-skills/`：按项目名备份的项目级 skill 文件夹
- `scripts/backup-skills.ps1`：从当前电脑同步已安装 skills 到本项目
- `scripts/install-skills.ps1`：在新电脑上一键恢复 skills
- `scripts/package-skills.ps1`：把当前备份打包为 zip
- `manifest.json` / `manifest.md`：自动生成的 skill 清单

## 备份当前电脑的全局 skills

在本项目根目录运行：

```powershell
.\scripts\backup-skills.ps1
```

之后如果又安装了新的 skill，再运行一次同样的命令即可。

## 备份某个项目内的 skills

如果某个项目里有 `.agents/skills/`，运行：

```powershell
.\scripts\backup-skills.ps1 -ProjectPath "E:\path\to\your-project"
```

也可以一次备份多个项目：

```powershell
.\scripts\backup-skills.ps1 -ProjectPath "E:\project-a","E:\project-b"
```

## 打包

```powershell
.\scripts\package-skills.ps1
```

生成的 zip 会放在 `dist/` 目录。

## 新电脑一键恢复

把这个项目复制到新电脑后，在项目根目录运行：

```powershell
.\scripts\install-skills.ps1
```

如果目标电脑已经有同名 skill，默认会跳过。要覆盖同名 skill：

```powershell
.\scripts\install-skills.ps1 -Force
```

恢复后重启 Codex，让新 skills 生效。

## 恢复项目级 skills

进入新电脑上的目标项目目录，运行这个备份项目里的脚本：

```powershell
"E:\codex project\04-工具系统\skill汇总\scripts\install-skills.ps1" -InstallProjectSkills -ProjectName "your-project"
```

也可以指定恢复到哪个项目目录：

```powershell
.\scripts\install-skills.ps1 -InstallProjectSkills -ProjectName "your-project" -ProjectDestination "E:\path\to\your-project"
```

## 说明

默认不备份 `.system`，因为这是 Codex 自带的系统 skills，新电脑安装 Codex 后会自动提供。只备份你额外安装或自定义的用户级 skills。
