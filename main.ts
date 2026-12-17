// Boost-X daily 16 Des entry: validate POSTS.json, then copy it to the output dir.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"));
const parsed: unknown = JSON.parse(raw.toString("utf8"));

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  fail("POSTS.json must be an object with a posts list");
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must list between 1 and 4 addresses");
}

const statusPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)([/?#].*)?$/;
const seen = new Set<string>();
let handle: string | null = null;

for (const post of posts) {
  if (typeof post !== "string") fail("every post address must be a string");
  const match = statusPattern.exec(post);
  if (!match) fail(`not an X status address: ${post}`);
  const id = match[4];
  if (seen.has(id)) fail(`duplicate post id: ${id}`);
  seen.add(id);
  const owner = match[3].toLowerCase();
  if (handle === null) handle = owner;
  else if (owner !== handle) fail("all posts must come from one X account");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
