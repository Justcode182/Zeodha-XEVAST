import { spawnSync } from "node:child_process";
import { cpSync } from "node:fs";

for (const [app, assets] of [["frontend", "website-assets"], ["dashboard", "dashboard-assets"]]) {
  const result = spawnSync(process.execPath, ["node_modules/react-scripts/scripts/build.js"], {
    cwd: new URL("../" + app + "/", import.meta.url),
    env: {
      ...process.env,
      CI: "false",
      GENERATE_SOURCEMAP: "false",
      PUBLIC_URL: "/" + assets,
      BUILD_PATH: "../public/" + assets,
    },
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

cpSync(new URL("../frontend/public/media", import.meta.url), new URL("../public/media", import.meta.url), { recursive: true });
