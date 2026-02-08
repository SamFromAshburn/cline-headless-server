# Copilot Skills MCP Server

An MCP (Model Context Protocol) server that runs predefined skills via GitHub Copilot CLI. Skills are defined in markdown files, giving you full control over what the server can do.

## Prerequisites

1. **GitHub CLI (gh)**: Install from https://cli.github.com/
2. **GitHub Copilot CLI**: The Copilot CLI is bundled with `gh` and auto-downloads on first use. Just run:
   ```bash
   gh copilot --help
   ```
3. **Authentication**: Make sure you're logged in:
   ```bash
   gh auth login
   ```

## Installation

```bash
npm install
npm run build
```

## Usage

### As an MCP Server (stdio)

The server communicates via stdio, making it compatible with MCP clients:

```bash
npm start
```

### Creating Skills

Skills are markdown files in the `skills/` directory. Each skill defines:
- **Name** (from the `# Heading`)
- **Description** (from `## Description` section)
- **Parameters** (from `## Parameters` section)
- **Prompt Template** (from `## Prompt Template` code block)

Example skill file (`skills/add-numbers.md`):

```markdown
# Add Numbers Skill

## Description
Adds two numbers together.

## Parameters
- `a` (number, required): First number to add
- `b` (number, required): Second number to add

## Prompt Template
\`\`\`
Calculate the sum of {{a}} + {{b}}.
Reply with ONLY the numeric result.
\`\`\`
```

### Available Tools

The server automatically generates tools from skill files:

- `list_skills` - Lists all available skills
- `skill_<id>` - Executes a specific skill (e.g., `skill_add-numbers`)

## MCP Configuration

Add this server to your MCP client configuration:

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "copilot-skills": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/dist/index.js"]
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "copilot-skills": {
      "command": "node",
      "args": ["/path/to/copilot-skills-mcp-server/dist/index.js"]
    }
  }
}
```

## Included Skills

| Skill | Description |
|-------|-------------|
| `add-numbers` | Adds two numbers together |
| `explain-command` | Explains what a shell command does |
| `git-command` | Generates git commands from descriptions |

## Development

```bash
# Watch mode
npm run dev

# Build
npm run build
```

## License

MIT
