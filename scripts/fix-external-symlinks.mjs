// Next.js 16 (Turbopack) writes externalized server packages (e.g. "pg") into
// .next/node_modules/<name>-<hash> as symlinks pointing back to the repo's
// node_modules. Deploying the build output breaks those symlinks (their target
// is not part of the bundle). The compiled server imports the package under
// the hashed name, so instead of removing the links we replace each one with a
// real copy of its target: same resolution, never a dangling symlink.
import { existsSync, readdirSync, readlinkSync, rmSync, cpSync } from "node:fs";
import { join, resolve, dirname } from "node:path";

const dir = ".next/node_modules";

if (!existsSync(dir)) {
  process.exit(0);
}

for (const entry of readdirSync(dir)) {
  const link = join(dir, entry);
  let target;
  try {
    target = readlinkSync(link);
  } catch {
    continue; // not a symlink
  }
  const resolvedTarget = resolve(dirname(link), target);
  if (!existsSync(resolvedTarget)) {
    console.warn(`[fix-external-symlinks] skipping ${link}: missing target ${target}`);
    continue;
  }
  rmSync(link);
  cpSync(resolvedTarget, link, { recursive: true });
  console.log(`[fix-external-symlinks] replaced symlink ${entry} -> ${target} with a real copy`);
}
