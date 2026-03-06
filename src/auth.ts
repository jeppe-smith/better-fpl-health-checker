import type { BrowserContext, Page } from "playwright";
import { BASE_URL } from "./config.js";

export async function login(context: BrowserContext, page: Page): Promise<void> {
  const email = process.env.FPL_EMAIL;
  const password = process.env.FPL_PASSWORD;
  const extEmail = process.env.EXT_EMAIL;
  const extPassword = process.env.EXT_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "FPL_EMAIL and FPL_PASSWORD environment variables must be set",
    );
  }

  if (!extEmail || !extPassword) {
    throw new Error(
      "EXT_EMAIL and EXT_PASSWORD environment variables must be set",
    );
  }

  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  // Extension opens a second tab — log in there first
  const extPage = context.pages()[1];
  if (extPage) {
    console.log("Logging in to extension...");
    await extPage.bringToFront();
    await extPage.fill("#email", extEmail);
    await extPage.fill("#password", extPassword);
    await extPage.click("button[type='submit']");
    await extPage.getByText("Signed in").waitFor({ timeout: 15_000 });
    await extPage.close();
    console.log("Extension login complete.");
    await page.bringToFront();
  }

  // Accept cookies
  await page.click("#onetrust-accept-btn-handler");

  // Open login form
  await page.getByRole("button", { name: "Log in" }).click();

  // Fill credentials and submit
  await page.fill("input[name='username']", email);
  await page.fill("input[name='password']", password);
  await page.click("button[type='submit']");

  // Wait for redirect and confirm we're logged in
  await page.waitForURL(`${BASE_URL}/**`, { timeout: 30_000 });
  await page.getByText("Fart Magoos").waitFor({ timeout: 15_000 });

  // Confirm extension is injected
  await page.waitForSelector("body.better-fpl", { timeout: 15_000 });
  console.log("Extension injected successfully.");
}
