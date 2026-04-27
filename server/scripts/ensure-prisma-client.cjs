/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");

function ensureDir(p) {
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true });
  }
}

function main() {
  const root = process.cwd();
  const generated = path.join(root, "node_modules", ".prisma", "client");
  const targetBase = path.join(root, "node_modules", "@prisma", "client", ".prisma");
  const target = path.join(targetBase, "client");

  if (!fs.existsSync(generated)) {
    console.warn(
      "[ensure-prisma-client] Generated client not found at node_modules/.prisma/client. Run `npx prisma generate`.",
    );
    return;
  }

  ensureDir(targetBase);

  if (fs.existsSync(target)) {
    return;
  }

  try {
    fs.symlinkSync(generated, target, "junction");
    console.log("[ensure-prisma-client] Created junction for @prisma/client .prisma directory.");
  } catch (err) {
    console.warn("[ensure-prisma-client] Failed to create junction:", err);
  }
}

main();

