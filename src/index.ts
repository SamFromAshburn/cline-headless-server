#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { copilotSuggest } from "./copilot-cli.js";
import {
  loadSkillsFromDirectory,
  renderPrompt,
  validateArgs,
  Skill,
} from "./skill-loader.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load skills from the skills directory (relative to project root)
const skillsDir = join(__dirname, "..", "skills");
const skills = loadSkillsFromDirectory(skillsDir);

/**
 * Convert a Skill to an MCP Tool definition
 */
function skillToTool(skill: Skill): Tool {
  const properties: Record<string, object> = {};
  const required: string[] = [];

  for (const param of skill.parameters) {
    properties[param.name] = {
      type: param.type,
      description: param.description,
    };
    if (param.required) {
      required.push(param.name);
    }
  }

  return {
    name: `skill_${skill.id}`,
    description: `${skill.name}: ${skill.description}`,
    inputSchema: {
      type: "object" as const,
      properties,
      required,
    },
  };
}

// Build tools list from loaded skills
const tools: Tool[] = [
  // Add a utility tool to list available skills
  {
    name: "list_skills",
    description: "Lists all available skills that can be executed",
    inputSchema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
  // Convert each skill to a tool
  ...Array.from(skills.values()).map(skillToTool),
];

// Create the MCP server
const server = new Server(
  {
    name: "copilot-skills-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    // Handle list_skills
    if (name === "list_skills") {
      const skillList = Array.from(skills.values())
        .map((s) => `- ${s.id}: ${s.name}\n  ${s.description}`)
        .join("\n\n");
      return {
        content: [
          {
            type: "text",
            text: `Available skills:\n\n${skillList}`,
          },
        ],
      };
    }

    // Handle skill execution
    if (name.startsWith("skill_")) {
      const skillId = name.replace("skill_", "");
      const skill = skills.get(skillId);

      if (!skill) {
        return {
          content: [
            {
              type: "text",
              text: `Unknown skill: ${skillId}`,
            },
          ],
          isError: true,
        };
      }

      // Validate arguments
      const validation = validateArgs(skill, args as Record<string, unknown>);
      if (!validation.valid) {
        return {
          content: [
            {
              type: "text",
              text: `Validation error: ${validation.error}`,
            },
          ],
          isError: true,
        };
      }

      // Render the prompt with arguments
      const prompt = renderPrompt(skill.promptTemplate, args as Record<string, unknown>);

      // Execute via Copilot CLI
      const result = await copilotSuggest({ prompt });

      return {
        content: [
          {
            type: "text",
            text: result.success
              ? result.output
              : `Error: ${result.error}\n${result.output}`,
          },
        ],
        isError: !result.success,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: `Unknown tool: ${name}`,
        },
      ],
      isError: true,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error executing tool: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Copilot Skills MCP Server running on stdio");
  console.error(`Loaded ${skills.size} skills from ${skillsDir}`);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
