// Entry for makefun-x-reposts-02: copies POSTS.json from the repository root to /output/POSTS.json,
// where the gate reads it. The posts below are the entry itself (see POSTS.json, which must match).
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const POSTS: string[] = [
  "https://x.com/sjwlowic/status/2125801898620178539",
  "https://x.com/sjwlowic/status/2125854134150856887",
  "https://x.com/sjwlowic/status/2126548696435503248",
];

export function isValidPostUrl(url: string): boolean {
  // Require the exact path shape /<handle>/status/<numeric id>: a 1-15
  // character handle, the literal "status" segment, and a purely numeric
  // post id with nothing before or after it.
  return /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/\d+$/.test(url);
}

export function postIdOf(url: string): string | null {
  const match = /^https:\/\/(?:x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/(\d+)$/.exec(url);
  return match ? match[1] : null;
}

export function validatePosts(posts: string[]): string[] {
  const seen = new Set<string>();
  return posts.filter((p) => {
    if (!isValidPostUrl(p) || seen.has(p)) return true;
    seen.add(p);
    return false;
  });
}

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const invalid = validatePosts(POSTS);
if (invalid.length > 0) {
  console.error(`Invalid post URLs: ${invalid.join(', ')}`);
  process.exit(1);
}
const listed = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8')) as { posts: string[] };
if (JSON.stringify(listed.posts) !== JSON.stringify(POSTS)) {
  console.error('POSTS.json does not match the POSTS list in main.ts');
  process.exit(1);
}
console.log(`makefun-x-reposts-02: ${POSTS.length} posts`);
for (const post of POSTS) {
  console.log(`post id: ${postIdOf(post)}`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
