import type { CheckFailure } from "./runner.js";

export async function sendFailures(failures: CheckFailure[]): Promise<void> {
  const lines = failures.map((f) => `• *${f.name}*\n  ${f.error}`);
  const text = `:warning: *Better FPL Health Check — ${failures.length} failure(s)*\n\n${lines.join("\n\n")}`;

  await sendSlackMessage(text);
}

export async function sendError(error: unknown): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  const text = `:x: *Better FPL Health Check — Fatal Error*\n\n\`\`\`${message}\`\`\``;

  await sendSlackMessage(text);
}

async function sendSlackMessage(text: string): Promise<void> {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) {
    throw new Error("SLACK_WEBHOOK_URL environment variable must be set");
  }
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    console.error(
      `Slack webhook failed: ${response.status} ${response.statusText}`,
    );
  }
}
