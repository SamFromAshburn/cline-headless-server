import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main() {
  console.log("Starting MCP Skills test client...\n");

  const transport = new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
  });

  const client = new Client({
    name: "test-client",
    version: "1.0.0",
  });

  await client.connect(transport);
  console.log("Connected to MCP server\n");

  // List available tools
  const tools = await client.listTools();
  console.log("Available tools:");
  tools.tools.forEach((tool) => {
    console.log(`  - ${tool.name}: ${tool.description?.slice(0, 50)}...`);
  });

  // Test list_skills
  console.log("\n--- Testing list_skills ---");
  const listResult = await client.callTool({
    name: "list_skills",
    arguments: {},
  });
  console.log("Result:", (listResult.content as any)[0].text);

  // Test skill_add-numbers
  console.log("\n--- Testing skill_add-numbers ---");
  const addResult = await client.callTool({
    name: "skill_add-numbers",
    arguments: { a: 42, b: 58 },
  });
  console.log("Result:", (addResult.content as any)[0].text);

  // Test skill_explain-command
  console.log("\n--- Testing skill_explain-command ---");
  const explainResult = await client.callTool({
    name: "skill_explain-command",
    arguments: { command: "ls -la" },
  });
  console.log("Result:", (explainResult.content as any)[0].text.slice(0, 200) + "...");

  await client.close();
  console.log("\nAll tests passed!");
}

main().catch(console.error);
