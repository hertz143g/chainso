import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const buildPath = mkdtempSync(join(tmpdir(), "chainso-pages-"));
const output = join(root, "out", "love-pages");
const basePath = process.env.PAGES_BASE_PATH ?? "/chainso";
if (basePath && !/^\/[A-Za-z0-9._~-]+(?:\/[A-Za-z0-9._~-]+)*$/.test(basePath)) {
  throw new Error("PAGES_BASE_PATH must be empty or a repository path without a trailing slash.");
}

function copy(source, destination = source) {
  cpSync(join(root, source), join(buildPath, destination), { recursive: true });
}

function run(command, args) {
  execFileSync(command, args, {
    cwd: buildPath,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_CHAINSO_BASE_PATH: basePath },
  });
}

try {
  for (const file of ["package.json", "package-lock.json", "postcss.config.mjs", "tsconfig.json"]) copy(file);
  for (const folder of ["components", "hooks", "lib"]) copy("src/" + folder);
  for (const file of ["demo", "layout.tsx", "globals.css", "favicon.ico"]) copy("src/app/" + file);
  copy("public/demo-love");
  copy("public/icons/heart.png");
  writeFileSync(join(buildPath, "src/app/page.tsx"), 'export { default, metadata } from "./demo/page";\n');
  writeFileSync(join(buildPath, "next.config.mjs"), `export default { output: "export", basePath: ${JSON.stringify(basePath)}, trailingSlash: true };\n`);
  run("npm", ["ci", "--prefer-offline", "--no-audit", "--no-fund"]);
  run(process.execPath, ["node_modules/next/dist/bin/next", "build"]);
  writeFileSync(join(buildPath, "out", ".nojekyll"), "");
  rmSync(output, { recursive: true, force: true });
  mkdirSync(join(root, "out"), { recursive: true });
  cpSync(join(buildPath, "out"), output, { recursive: true });
  console.log(`GitHub Pages export: ${output}`);
} finally {
  rmSync(buildPath, { recursive: true, force: true });
}
