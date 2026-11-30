import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const srcDir = join(root, "src");
const violations = [];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = existsSync(srcDir) ? walk(srcDir) : [];

function isApi(rel) {
  return rel.startsWith("src/api/");
}

function importsWorld(rel, content) {
  if (!rel.startsWith("src/worlds/")) return false;
  const home = rel.split("/").slice(0, 3).join("/");
  return [...content.matchAll(/@\/worlds\/([a-z]+)\//g)].some((match) => (`src/worlds/${match[1]}` !== home));
}

for (const file of files) {
  const rel = relative(root, file).replaceAll("\\", "/");
  if (!/\.(ts|tsx)$/.test(rel)) continue;
  const content = readFileSync(file, "utf8");
  const lines = content.split("\n");

  lines.forEach((line, index) => {
    const at = `${rel}:${index + 1}`;
    if (/\bfetch\s*\(|XMLHttpRequest/.test(line) && !isApi(rel)) violations.push(`${at}: fetch outside src/api`);
    if (/\b(localStorage|sessionStorage)\b/.test(line) && !isApi(rel)) violations.push(`${at}: storage outside src/api`);
    if (/import\.meta\.env/.test(line) && rel !== "src/config.ts") violations.push(`${at}: import.meta.env outside config.ts`);
    if (/Math\.random\s*\(/.test(line) && rel.startsWith("src/worlds/")) violations.push(`${at}: Math.random in a world`);
    if (/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg\.com|cdnjs|googleusercontent\.com|generativelanguage\.googleapis\.com/.test(line)) {
      violations.push(`${at}: external font/CDN reference`);
    }
    if (/["'](openai|@google\/genai)["']/.test(line)) violations.push(`${at}: AI SDK import`);
  });

  if (importsWorld(rel, content)) violations.push(`${rel}: world imports another world`);
}

for (const extra of ["index.html", "dist/index.html"]) {
  const path = join(root, extra);
  if (!existsSync(path)) continue;
  const content = readFileSync(path, "utf8");
  for (const needle of ["fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr", "unpkg.com", "cdnjs", "googleusercontent.com", "@google/genai"]) {
    if (content.includes(needle)) violations.push(`${extra}: contains ${needle}`);
  }
}

if (violations.length > 0) {
  console.error(`lint:rules found ${violations.length} violation(s):`);
  for (const violation of violations) console.error(`- ${violation}`);
  process.exit(1);
}
console.log("lint:rules: 0 violations");
