import { app, InvocationContext } from "@azure/functions";
import { exec } from "child_process";
import { promisify } from "util";

const execPromise = promisify(exec);

export async function nightlyWorkflowTrigger(timer: any, context: InvocationContext): Promise<void> {
    context.log('Timer trigger function processed a request.');

    // Path to your specific nightly workflow
    const workflowPath = "./workflows/nightly-audit.md";
    
    // Command to run the CLI headlessly
    // Ensure environment variables for API keys are set in Azure App Settings
    const command = `npx -y @cline/cli run ${workflowPath} --non-interactive`;

    try {
        context.log(`Starting Nightly Workflow: ${workflowPath}`);
        const { stdout, stderr } = await execPromise(command);
        
        if (stderr) context.warn(`CLI Warning: ${stderr}`);
        context.log(`Workflow Summary: ${stdout}`);
        
        // Optional: Send this stdout to an Azure Table or Blob for your morning review
    } catch (error) {
        context.error(`Failed to run nightly workflow: ${error.message}`);
    }
}

// Schedule: Runs at 02:00 AM every day (NCRONTAB expression)
app.timer('nightlyWorkflowTimer', {
    schedule: '0 0 2 * * *',
    handler: nightlyWorkflowTrigger
});