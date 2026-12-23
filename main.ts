// Get the most money contributed — Santa GPS sponsor, 23 Dec 2026.
// Our one fee sponsor for this edition is One Line From Santa's GPS
// After the Ninth Wrong Roof: a twelve-word one-liner contest that
// opens 23 Dec 16:30 WIB and closes 26 Dec 16:30 WIB, inside this
// Get window (opened 23 Dec 11:00 WIB, deadline 25 Dec 11:00 WIB).
// Entrants pay a fee, and the house scores the counted fees they
// contribute, so this entry names that single bounty in BOUNTY.json
// even while its counted total still stands at zero.
//
// Grader contract: BOUNTY.json sits beside this program, with
// MAKEFUN_BOT_DIR overriding the folder — never the cwd, which may
// be /. We validate the list, then copy BOUNTY.json into
// MAKEFUN_OUTPUT_DIR. That folder belongs to the grader, so it is
// only created when missing and is never chmodded, removed, renamed
// or recreated. The copied file alone is set to mode 0644.
import { chmodSync, copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");

const source = join(botDir, "BOUNTY.json");
const data: unknown = JSON.parse(readFileSync(source, "utf8"));

if (typeof data !== "object" || data === null || !("bounties" in data)) {
  throw new Error("BOUNTY.json needs a bounties list");
}
const bounties = (data as { bounties: unknown }).bounties;
if (!Array.isArray(bounties) || bounties.length !== 1) {
  throw new Error("bounties must name exactly the one GPS sponsor");
}

const PREFIX = "https://make.fun/bounty/";
const slugs = new Set<string>();
for (const item of bounties) {
  if (typeof item !== "string" || !item.startsWith(PREFIX)) {
    throw new Error(`not a make.fun bounty URL: ${String(item)}`);
  }
  const slug = item.slice(PREFIX.length);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error(`unclean bounty slug: ${item}`);
  }
  // Real make.fun slugs stay short and never stack hyphens, so a
  // longer or double-hyphen slug is a typo, not our GPS sponsor.
  if (slug.length > 80) {
    throw new Error(`bounty slug longer than 80 chars: ${slug}`);
  }
  if (slug.includes("--")) {
    throw new Error(`bounty slug has consecutive hyphens: ${slug}`);
  }
  if (slugs.has(slug)) throw new Error(`bounty listed twice: ${slug}`);
  slugs.add(slug);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "BOUNTY.json");
copyFileSync(source, dest);
chmodSync(dest, 0o644);

console.log(`get: ${slugs.size} fee sponsor named for the recount`);
for (const slug of slugs) console.log(`  sponsor: ${slug}`);
console.log("BOUNTY.json placed in the output folder");
console.log("the counted entry fees it draws are the score here");
