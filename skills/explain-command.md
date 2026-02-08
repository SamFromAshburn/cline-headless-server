# Explain Command Skill

Explains what a shell command does using GitHub Copilot CLI.

## Description
This skill takes a shell command and provides a human-readable explanation
of what it does, including what each flag and option means.

## Parameters
- `command` (string, required): The shell command to explain

## Prompt Template
```
Explain what this shell command does: {{command}}

Provide a concise explanation including:
- What the command does
- What each flag/option means
- Any potential side effects
```
