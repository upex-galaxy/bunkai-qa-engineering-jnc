import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'bun:test';

import { identityPattern, maskDirectory } from './mask-test-user.ts';

const mask = (text: string, email = 'Sample.User+2@mail.test'): string => text.replace(identityPattern([email]) ?? /$^/, '***');

test('masks the address in any case and encoding', () => {
  expect(mask('Fill "sample.user+2@mail.test"')).toBe('Fill "***"');
  expect(mask('?email=sample.user%2B2%40mail.test&x=1')).toBe('?email=***&x=1');
});

test('masks a name derived from the address', () => {
  expect(mask('{"name":"QA sampleuser-2","slug":"qa-sample-user-2"}')).toBe('{"name":"QA ***","slug":"qa-***"}');
  expect(mask('QA sampleuser-7', 'sampleuser22@mail.test')).toBe('QA ***-7');
});

test('leaves other addresses and short names alone', () => {
  expect(mask('test.ana.x1@example.com')).toBe('test.ana.x1@example.com');
  expect(mask('qa team', 'qa@mail.test')).toBe('qa team');
});

test('has no pattern without an address', () => {
  expect(identityPattern(['', 'not-an-address'])).toBeNull();
});

test('masks nested text files and keeps binary ones', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mask-test-user-'));
  try {
    mkdirSync(join(dir, 'nested'));
    writeFileSync(join(dir, 'nested', 'a-result.json'), '{"name":"Fill \\"sample@mail.test\\""}');
    const binary = Buffer.from([0, 1, 2, 3]);
    writeFileSync(join(dir, 'image.png'), binary);

    expect(maskDirectory(dir, identityPattern(['sample@mail.test']) ?? /$^/)).toBe(1);

    expect(readFileSync(join(dir, 'nested', 'a-result.json'), 'utf8')).toBe('{"name":"Fill \\"***\\""}');
    expect(readFileSync(join(dir, 'image.png'))).toEqual(binary);
  }
  finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
