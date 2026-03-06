import type { Page } from "playwright";

export interface Check {
  name: string;
  action: (page: Page) => Promise<void>;
}

export const BASE_URL = "https://fantasy.premierleague.com";

export const checks: Check[] = [
  {
    name: "Points: player form",
    action: async (page) => {
      await page
        .getByRole("link", { name: /^Points$/ })
        .first()
        .click();
      await page.waitForSelector(".playerPoints", { timeout: 15_000 });
    },
  },
];
