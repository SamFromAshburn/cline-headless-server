import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { exec } from "child_process";
import { promisify } from "util";

const execPromise = promisify(exec);

const server = new Server({
    name: "cline-headless-executor",
    version: "1.0.0",
}, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [{
        name: "run_nightly_workflow",
        description: "Executes a Cline workflow headlessly on the Azure server.",
        inputSchema: {
            type: "object",
            properties: {
                workflowPath: { type: "string", description: "Path to the .md workflow" }
            },
            required: ["workflowPath"]
        },
    }],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "run_nightly_workflow") {
        const { workflowPath } = request.params.arguments as { workflowPath: string };

        // This triggers the Cline CLI headlessly
        // --non-interactive ensures it doesn't wait for user approval
        const command = `npx @cline/cli run ${workflowPath} --non-interactive`;
        
        // We run this without 'await' if you want it to be a fire-and-forget nightly task,
        // or keep 'await' if you want the MCP tool to wait for completion.
        exec(command, (error, stdout, stderr) => {
            console.log(`Workflow started: ${stdout}`);
        });

        return {
            content: [{ type: "text", text: `Workflow ${workflowPath} has been triggered headlessly on Azure.` }]
        };
    }
    throw new Error("Tool not found");
});