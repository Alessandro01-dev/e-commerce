const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");

module.exports = async () => {
  const envFile = path.resolve(__dirname, ".env.test");
  const { DB_URL } = parseEnv(fs.readFileSync(envFile, "utf8"));

  let dbName = "";
  try {
    dbName = new URL(DB_URL).pathname.replace(/^\//, "");
  } catch {}

  if (dbName !== "ecommerce_test") {
    throw new Error(
      `DB_URL in e2e/.env.test points to "${dbName}", not to ecommerce_test: stop.`,
    );
  }

  execSync("node --env-file=.env.test seed/seed.js", {
    cwd: __dirname,
    stdio: "inherit",
  });
};
