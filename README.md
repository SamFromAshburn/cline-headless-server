# cline-headless-server
Cline Headless Server for trusted workflows

## Overview
This project solves an issue where I have great Cline workflows, but I want to run these at a scheduled time for workflows that I know work.

## Azure Deployment Steps
To host this reliably, use Azure Functions (Flex Consumption plan is recommended for low-latency cold starts).

Create the Resources:

Use the Azure Developer CLI (azd) for a fast setup.

Run azd init -t azure-functions-typescript to get a base project structure.

Enable Easy Auth:

1. Go to your Function App in the Azure Portal.
2. Navigate to Authentication > Add identity provider.
3. Choose Microsoft (Entra ID). This ensures only you (authenticated via VS Code/Cline) can call your server.

Deployment:

Bash
npm install @modelcontextprotocol/sdk
azd up

For the CLI to run without you being there to "approve" anything, you must configure your Azure Function App Settings with your LLM credentials.Setting NameDescriptionCLINE_API_KEYYour Anthropic, OpenAI, or OpenRouter key.
CLINE_MODEL_ID The specific model (e.g., claude-3-5-sonnet-20241022).
WEBSITE_RUN_FROM_PACKAGE Set to 1 (Standard for Azure deployment).


Testing this locally is a smart move because debugging NCRONTAB schedules and Child Processes in the cloud can be a headache.

To simulate the Azure environment on your machine, you’ll use the Azure Functions Core Tools.

## 1. Prerequisites
Ensure you have the following installed:

Azure Functions Core Tools: npm install -g azure-functions-core-tools@4

Cline CLI: npm install -g @cline/cli (to verify the command works in your terminal first).

## 2. Local Environment Setup
Azure Functions use a file called local.settings.json to mimic the Environment Variables you'll eventually set in the portal.

Create/Update local.settings.json:

JSON
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "CLINE_API_KEY": "your-api-key-here",
    "CLINE_MODEL_ID": "claude-3-5-sonnet-20241022"
  }
}
## 3. Triggering the "Nightly" Job Manually
You don't want to wait until 2:00 AM to see if it works. You can "force" a timer trigger execution via an HTTP call to the admin endpoint.

Start your local server:

Bash
npm run build
func start
Fire the trigger manually: Open a second terminal and run this curl command (or use Postman):

Bash
curl -X POST http://localhost:7071/admin/functions/nightlyWorkflowTimer -H "Content-Type: application/json" -d "{}"
Note: nightlyWorkflowTimer must match the name you gave in app.timer().

## 4. Testing the MCP Server Connection
If you want to test the MCP Server part (the SSE connection) before pushing to Azure:

Run the project: func start

Point Cline to it: Update your local cline_mcp_settings.json to point to your local localhost URL:

JSON
{
  "mcpServers": {
    "local-azure-bridge": {
      "command": "curl",
      "args": ["-X", "POST", "http://localhost:7071/api/mcp"],
      "transport": "sse"
    }
  }
}

## Common Troubleshooting Tips
Pathing: In the exec() command, ensure the path to your .md workflow is relative to the root of your project folder.

Permissions: If npx fails locally, try running npm install @cline/cli inside your project folder so it’s available in node_modules.

Logs: Watch the terminal where func start is running; it will stream the stdout and stderr from the Cline CLI directly to you.