import { config } from "dotenv";
import { launchBrowser } from "./browser.js";
import { login } from "./auth.js";
import { runChecks } from "./runner.js";
import { sendFailures, sendError } from "./slack.js";
import { pullExtension, buildExtension, getExtensionPath } from "./extension.js";

config();

async function main(): Promise<void> {
  console.log("Pulling extension...");
  pullExtension();

  console.log("Building extension...");
  buildExtension();

  const extensionPath = getExtensionPath();
  console.log(`Extension ready at ${extensionPath}`);

  console.log("Launching browser...");
  const context = await launchBrowser(extensionPath);
  const page = context.pages()[0] ?? (await context.newPage());

  try {
    console.log("Logging in to FPL...");
    await login(context, page);

    console.log("Running checks...");
    const failures = await runChecks(page);

    if (failures.length === 0) {
      console.log("All checks passed.");
    } else {
      console.log(`${failures.length} check(s) failed:`);
      for (const f of failures) {
        console.log(`  - ${f.name}: ${f.error}`);
      }
      await sendFailures(failures);
    }
  } finally {
    await context.close();
  }
}

main().catch(async (err) => {
  console.error("Health check failed:", err);
  await sendError(err).catch((slackErr) => {
    console.error("Failed to send error to Slack:", slackErr);
  });
  process.exit(1);
});
