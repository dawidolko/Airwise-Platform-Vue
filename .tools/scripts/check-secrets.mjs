/*
 * Scans the tracked files for credentials committed by mistake.
 *
 *   npm run check:secrets
 *
 * The repository is public and the OpenAQ job reads a real key from the
 * environment, so the risk is concrete: a key pasted into a tracked file
 * instead of a GitHub Actions secret or the ignored .env. Only tracked files
 * are scanned, and a match is reported by its first characters only, so the
 * check never copies a key into a CI log.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const patterns = [
  { name: 'OpenAQ API key assignment', regex: /OPENAQ_API_KEY\s*[=:]\s*['"]?[A-Za-z0-9]{20,}/ },
  { name: 'OpenAI API key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Anthropic API key', regex: /\bsk-ant-[A-Za-z0-9-]{20,}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'GitHub fine-grained token', regex: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  {
    name: 'Cloudflare API token assignment',
    regex: /CLOUDFLARE_API_TOKEN\s*[=:]\s*['"]?[A-Za-z0-9_-]{30,}/,
  },
  { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const skipExtensions = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|pdf|zip|gz)$/i;
const selfPath = '.tools/scripts/check-secrets.mjs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && file !== selfPath && !skipExtensions.test(file));

const findings = [];
for (const file of files) {
  let contents;
  try {
    contents = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    const match = pattern.regex.exec(contents);
    if (!match) continue;
    const line = contents.slice(0, match.index).split('\n').length;
    findings.push({ file, line, name: pattern.name, sample: match[0].slice(0, 8) });
  }
}

if (findings.length === 0) {
  console.log(`No credentials found in ${files.length} tracked files.`);
  process.exit(0);
}

console.error('Possible credentials found in tracked files:\n');
for (const finding of findings) {
  console.error(`  ${finding.file}:${finding.line}  ${finding.name} (${finding.sample}…)`);
}
console.error(
  '\nMove the value into a GitHub Actions secret or the ignored .env, and rotate the key.',
);
process.exit(1);
