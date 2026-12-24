# Importing the recovered companion source

The 51 original companion ZIP archives (509 files) have been recovered and consolidated into `AI_Automation_for_Business_All_Companions.zip` in the ChatGPT conversation. They are **not yet committed to this repository**.

## Import on a local machine

1. Download the consolidated ZIP from the conversation.
2. Clone this repository and switch into its root directory.
3. Extract the ZIP at repository root (it contains paths beginning with `chapters/`).
4. Review `git status` and check for sensitive data before committing.
5. Run `git add chapters`, `git commit -m "feat: import original companion labs for chapters 1-30"`, then `git push origin main`.

Do not commit API keys, credentials, personal information or generated runtime databases.

## Local audit (2026-12-24)

- ZIP integrity: passed.
- Unsafe archive paths: 0.
- Python test files discovered: 8.
- 6 ran successfully with the proper import path.
- 2 Chapter 11 MCP tests could not run because the `mcp` dependency was unavailable.
- JavaScript tests and integration tests have not yet been validated.
- The Chapter 29 files already in this repository were authored separately and should be reconciled with the recovered original companion implementation during import.
