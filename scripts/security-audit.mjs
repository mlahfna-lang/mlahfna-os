import fs from "node:fs";
import path from "node:path";

const ROOT = "/home/mlahfna/mlahfna-os";
const SRC_DIR = path.join(ROOT, "src");

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "generated" || entry.name === "node_modules") continue;
      results.push(...walkFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = walkFiles(SRC_DIR);
const issues = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, "utf8");

  // 1. Check for 'any' type usage
  const anyMatches = content.match(/:\s*any\b|<any>|as\s+any\b/g);
  if (anyMatches) {
    issues.push(`[STRICT-TS] Found forbidden 'any' type in ${rel}`);
  }

  // 2. Check for raw SQL usage
  if (/\$queryRaw|\$executeRaw/.test(content)) {
    issues.push(`[PRISMA-SEC] Found forbidden raw SQL ($queryRaw/$executeRaw) in ${rel}`);
  }

  // 3. Check for hardcoded secrets in client components
  const isClient = /^["']use client["']/m.test(content);
  if (isClient && /process\.env\.(?!NEXT_PUBLIC_)/.test(content)) {
    issues.push(`[SECRET-LEAK] Server env accessed inside 'use client' component in ${rel}`);
  }

  // 4. Check Server Actions for Zod validation & try/catch
  const isServerAction = /^["']use server["']/m.test(content);
  if (isServerAction) {
    if (!/z\.|zod|safeParse/.test(content)) {
      issues.push(`[ZOD-MISSING] Server Action file ${rel} does not use Zod validation`);
    }
    if (!/try\s*\{/.test(content)) {
      issues.push(`[ERROR-HANDLING] Server Action file ${rel} is missing try/catch block`);
    }
  }

  // 5. Check for dangerouslySetInnerHTML
  if (/dangerouslySetInnerHTML/.test(content)) {
    issues.push(`[XSS-RISK] Found dangerouslySetInnerHTML in ${rel}`);
  }
}

// 6. Check .gitignore protects .env
const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
if (!gitignore.includes(".env")) {
  issues.push(`[ENV-EXPOSURE] .gitignore does not ignore .env files`);
}

if (issues.length > 0) {
  console.error("❌ SECURITY AUDIT FAILED:");
  for (const issue of issues) {
    console.error("  - " + issue);
  }
  process.exit(1);
} else {
  console.log(`✅ SECURITY AUDIT PASSED (${files.length} source files scanned, 0 issues found).`);
}
