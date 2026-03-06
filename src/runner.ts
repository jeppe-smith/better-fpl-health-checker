import type { Page } from "playwright";
import { BASE_URL, checks } from "./config.js";

export interface CheckFailure {
  name: string;
  error: string;
}

export async function runChecks(page: Page): Promise<CheckFailure[]> {
  const failures: CheckFailure[] = [];

  for (const check of checks) {
    try {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await check.action(page);
    } catch (err) {
      failures.push({
        name: check.name,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return failures;
}
