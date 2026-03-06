import { chromium, type BrowserContext } from "playwright";

export async function launchBrowser(extensionPath?: string): Promise<BrowserContext> {
  const args = [
    "--no-sandbox",
    "--disable-blink-features=AutomationControlled",
  ];

  if (extensionPath) {
    args.push(
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
    );
  }

  const context = await chromium.launchPersistentContext("", {
    headless: false,
    args,
  });

  return context;
}
