#!/usr/bin/env bun
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MASKED = '***';
const MIN_NAME = 6;
const SEPARATOR = '(?:[-_.+ ]|%2B)?';

const literal = (text: string): string => text.replace(/[^a-z0-9]/gi, char => `\\u{${char.codePointAt(0)?.toString(16)}}`);

// Bunkai names a workspace after the address, with other separators, so the name part is matched on its own too.
export function identityPattern(emails: string[]): RegExp | null {
  const sources = emails.filter(email => email.includes('@')).flatMap((email) => {
    const [name, domain] = email.trim().split('@');
    const base = name.split('+')[0];
    const names = [name, base, base.replace(/\d+$/, '')]
      .map(part => part.replace(/[^a-z0-9]/gi, ''))
      .filter(part => part.length >= MIN_NAME)
      .map(part => `${[...part].join(SEPARATOR)}(?:(?:@|%40)${literal(domain)})?`);
    return [`${literal(name)}(?:@|%40)${literal(domain)}`, ...names];
  });
  return sources.length === 0 ? null : new RegExp(sources.join('|'), 'giu');
}

export function maskDirectory(dir: string, pattern: RegExp): number {
  let changed = 0;
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) { continue; }
    const path = join(entry.parentPath, entry.name);
    const bytes = readFileSync(path);
    if (bytes.includes(0)) { continue; }
    const text = bytes.toString('utf8');
    const clean = text.replace(pattern, MASKED);
    if (clean !== text) {
      writeFileSync(path, clean);
      changed++;
    }
  }
  return changed;
}

if (import.meta.main) {
  const dir = process.argv[2] ?? 'allure-results';
  const emails = Object.entries(process.env).filter(([name, value]) => name.endsWith('_EMAIL') && value).map(([, value]) => value as string);
  const pattern = identityPattern(emails);
  if (pattern === null) {
    console.log('mask-test-user: no test user in the environment, nothing to mask');
  }
  else {
    console.log(`mask-test-user: ${maskDirectory(dir, pattern)} file(s) masked in ${dir}`);
  }
}
