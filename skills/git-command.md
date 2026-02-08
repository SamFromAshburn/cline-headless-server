# Generate Git Command Skill

Generates a git command based on a natural language description.

## Description
This skill takes a description of what you want to do with git and
returns the appropriate git command.

## Parameters
- `description` (string, required): What you want to accomplish with git

## Prompt Template
```
I need a git command to: {{description}}

Reply with ONLY the git command, no explanation. 
If multiple commands are needed, separate them with && on a single line.
```
