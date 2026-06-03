---
name: pnpm-nix-setup
description: pnpm is missing from PATH on fresh Nix environments; must install the nodejs module first
---

The Nix environment does not have pnpm in PATH by default. All workflows fail with `bash: pnpm: command not found`.

**Why:** The project uses pnpm workspaces but the nodejs-20 module (which includes pnpm) is not pre-installed in the Nix config (`replit.nix` only has `pkgs.unzip`).

**How to apply:** Before running any pnpm command or starting workflows after a fresh environment, run `installProgrammingLanguage({ language: "nodejs" })` via code_execution, then `pnpm install` to restore node_modules.
