import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const EXTENSION_DIR = path.resolve(import.meta.dirname, "../../extension");
const EXTENSION_DIST = path.join(EXTENSION_DIR, "dist");

function getRepoUrl(): string {
  const url = process.env.EXTENSION_REPO_URL;
  if (!url) {
    throw new Error("EXTENSION_REPO_URL environment variable is not set");
  }
  return url;
}

function run(cmd: string, cwd?: string): void {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit" });
}

export function pullExtension(): void {
  const repoUrl = getRepoUrl();

  if (existsSync(path.join(EXTENSION_DIR, ".git"))) {
    console.log("Extension repo exists, pulling latest...");
    run("git fetch origin", EXTENSION_DIR);
    run("git reset --hard origin/master", EXTENSION_DIR);
  } else {
    console.log("Cloning extension repo...");
    run(`git clone ${repoUrl} ${EXTENSION_DIR}`);
  }
}

export function buildExtension(): void {
  console.log("Installing extension dependencies...");
  run("yarn", EXTENSION_DIR);
  console.log("Building extension...");
  run("yarn build:chrome", EXTENSION_DIR);
}

export function getExtensionPath(): string {
  if (!existsSync(EXTENSION_DIST)) {
    throw new Error(
      `Extension dist not found at ${EXTENSION_DIST}. Run pullExtension() and buildExtension() first.`,
    );
  }
  return EXTENSION_DIST;
}
