import { readFileSync, readdirSync, existsSync } from "fs";
import { join, basename } from "path";

export interface SkillParameter {
  name: string;
  type: "string" | "number";
  required: boolean;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  parameters: SkillParameter[];
  promptTemplate: string;
  filePath: string;
}

/**
 * Parses a skill markdown file and extracts the skill definition
 */
export function parseSkillFile(filePath: string): Skill | null {
  try {
    // Normalize line endings to \n
    const content = readFileSync(filePath, "utf-8").replace(/\r\n/g, "\n");

    // Extract name from first heading
    const nameMatch = content.match(/^#\s+(.+)/m);
    const name = nameMatch ? nameMatch[1].trim() : basename(filePath, ".md");

    // Extract description from ## Description section
    const descMatch = content.match(/##\s*Description\s*\n([\s\S]*?)(?=\n##|\n```|$)/i);
    const description = descMatch ? descMatch[1].trim() : "";

    // Extract parameters from ## Parameters section
    const paramsMatch = content.match(/##\s*Parameters\s*\n([\s\S]*?)(?=\n##|$)/i);
    const parameters: SkillParameter[] = [];
    
    if (paramsMatch) {
      const paramLines = paramsMatch[1].split("\n");
      for (const line of paramLines) {
        // Parse: - `name` (type, required/optional): description
        const paramMatch = line.match(/-\s*`(\w+)`\s*\((\w+),?\s*(required|optional)?\):\s*(.+)/i);
        if (paramMatch) {
          parameters.push({
            name: paramMatch[1],
            type: paramMatch[2].toLowerCase() as "string" | "number",
            required: paramMatch[3]?.toLowerCase() !== "optional",
            description: paramMatch[4].trim(),
          });
        }
      }
    }

    // Extract prompt template from code block after ## Prompt Template
    const promptMatch = content.match(/##\s*Prompt Template\s*\n```[\w]*\n([\s\S]*?)```/i);
    const promptTemplate = promptMatch ? promptMatch[1].trim() : "";

    if (!promptTemplate) {
      console.error(`Skill ${filePath} has no prompt template`);
      return null;
    }

    // Generate ID from filename
    const id = basename(filePath, ".md").replace(/\s+/g, "-").toLowerCase();

    return {
      id,
      name,
      description,
      parameters,
      promptTemplate,
      filePath,
    };
  } catch (error) {
    console.error(`Error parsing skill file ${filePath}:`, error);
    return null;
  }
}

/**
 * Loads all skills from a directory
 */
export function loadSkillsFromDirectory(skillsDir: string): Map<string, Skill> {
  const skills = new Map<string, Skill>();

  if (!existsSync(skillsDir)) {
    console.error(`Skills directory does not exist: ${skillsDir}`);
    return skills;
  }

  const files = readdirSync(skillsDir).filter((f) => f.endsWith(".md"));

  for (const file of files) {
    const filePath = join(skillsDir, file);
    const skill = parseSkillFile(filePath);
    if (skill) {
      skills.set(skill.id, skill);
      console.error(`Loaded skill: ${skill.id} (${skill.name})`);
    }
  }

  return skills;
}

/**
 * Renders a prompt template with the given arguments
 */
export function renderPrompt(template: string, args: Record<string, unknown>): string {
  let result = template;
  
  for (const [key, value] of Object.entries(args)) {
    const placeholder = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, "g");
    result = result.replace(placeholder, String(value));
  }

  return result;
}

/**
 * Validates arguments against skill parameters
 */
export function validateArgs(
  skill: Skill,
  args: Record<string, unknown>
): { valid: boolean; error?: string } {
  for (const param of skill.parameters) {
    const value = args[param.name];

    if (param.required && (value === undefined || value === null)) {
      return { valid: false, error: `Missing required parameter: ${param.name}` };
    }

    if (value !== undefined && value !== null) {
      if (param.type === "number" && typeof value !== "number") {
        return { valid: false, error: `Parameter ${param.name} must be a number` };
      }
      if (param.type === "string" && typeof value !== "string") {
        return { valid: false, error: `Parameter ${param.name} must be a string` };
      }
    }
  }

  return { valid: true };
}
