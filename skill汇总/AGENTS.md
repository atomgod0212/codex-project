# Skill Backup Rules

This repository is the user's Codex skill backup vault.

When installing, updating, creating, or modifying any Codex skill for this user:

1. Back up global skills by running:

   ```powershell
   .\scripts\backup-skills.ps1
   ```

2. If the skill is installed inside a project under `.agents/skills/`, also back up that project by running:

   ```powershell
   .\scripts\backup-skills.ps1 -ProjectPath "PATH_TO_PROJECT"
   ```

3. Regenerate a portable zip after meaningful backup changes:

   ```powershell
   .\scripts\package-skills.ps1
   ```

4. Do not back up `.system` unless the user explicitly asks for system skills too.

5. Keep `manifest.md` and `manifest.json` generated from the script rather than editing them by hand.
