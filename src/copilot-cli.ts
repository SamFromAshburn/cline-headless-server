import { spawn } from "child_process";

export interface CopilotSuggestOptions {
  prompt: string;
}

export interface CopilotExplainOptions {
  command: string;
}

export interface CopilotResult {
  success: boolean;
  output: string;
  error?: string;
}

/**
 * Executes a GitHub Copilot CLI command and returns the result
 */
async function executeCopilotCommand(prompt: string): Promise<CopilotResult> {
  return new Promise((resolve) => {
    // Escape quotes in prompt for shell
    const escapedPrompt = prompt.replace(/"/g, '\\"');
    const command = `gh copilot -- -p "${escapedPrompt}" -s --allow-all-tools`;
    
    const proc = spawn(command, [], {
      shell: true,
      env: { ...process.env },
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve({
          success: true,
          output: stdout.trim(),
        });
      } else {
        resolve({
          success: false,
          output: stdout.trim(),
          error: stderr.trim() || `Process exited with code ${code}`,
        });
      }
    });

    proc.on("error", (err) => {
      resolve({
        success: false,
        output: "",
        error: `Failed to execute command: ${err.message}`,
      });
    });
  });
}

/**
 * Uses GitHub Copilot CLI to answer a prompt
 * @param options - The prompt options
 * @returns The Copilot response
 */
export async function copilotSuggest(
  options: CopilotSuggestOptions
): Promise<CopilotResult> {
  return executeCopilotCommand(options.prompt);
}

/**
 * Uses GitHub Copilot CLI to explain a command
 * @param options - The explanation options including the command to explain
 * @returns The explanation of the command
 */
export async function copilotExplain(
  options: CopilotExplainOptions
): Promise<CopilotResult> {
  const prompt = `Explain this command: ${options.command}`;
  return executeCopilotCommand(prompt);
}

/**
 * Check if GitHub Copilot CLI is available
 * @returns True if the CLI is available and authenticated
 */
export async function checkCopilotCli(): Promise<CopilotResult> {
  return new Promise((resolve) => {
    const proc = spawn("gh", ["copilot", "--help"], {
      shell: true,
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    proc.on("close", (code) => {
      if (code === 0) {
        resolve({
          success: true,
          output: "GitHub Copilot CLI is available",
        });
      } else {
        resolve({
          success: false,
          output: "",
          error:
            stderr.trim() ||
            "GitHub Copilot CLI is not available. Make sure gh CLI is installed and the copilot extension is added.",
        });
      }
    });

    proc.on("error", () => {
      resolve({
        success: false,
        output: "",
        error:
          "GitHub CLI (gh) is not installed. Please install it from https://cli.github.com/",
      });
    });
  });
}
