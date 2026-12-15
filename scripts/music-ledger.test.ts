import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  allowedTrackIds,
  isAllowed,
  MUSIC_LEDGER,
  parseMusicPolicy,
  type MusicLedgerEntry,
} from '../src/features/music/ledger';

const MUSIC_DIR = join(process.cwd(), 'public', 'music');

describe('music licence ledger (BUG-28)', () => {
  it('lists every file in public/music exactly once', () => {
    const files = readdirSync(MUSIC_DIR).sort();
    const ledgerFiles = MUSIC_LEDGER.map((entry) => entry.file).sort();
    expect(ledgerFiles).toEqual(files);
    expect(new Set(MUSIC_LEDGER.map((entry) => entry.id)).size).toBe(MUSIC_LEDGER.length);
  });

  it('matches the hash recorded for each file', () => {
    for (const entry of MUSIC_LEDGER) {
      const hash = createHash('sha256')
        .update(readFileSync(join(MUSIC_DIR, entry.file)))
        .digest('hex');
      expect(hash.slice(0, 16), entry.file).toBe(entry.sha256Prefix);
    }
  });

  it('records source, author and licence for every track that is not unknown', () => {
    for (const entry of MUSIC_LEDGER.filter((item) => item.status !== 'unknown')) {
      expect(entry.author, entry.file).toBeTruthy();
      expect(entry.sourceUrl, entry.file).toMatch(/^https:\/\//);
      expect(entry.licence, entry.file).toBeTruthy();
      expect(entry.licenceUrl, entry.file).toMatch(/^https:\/\//);
    }
  });
});

describe('music build policy', () => {
  const entry = (status: MusicLedgerEntry['status']) => ({ ...MUSIC_LEDGER[0]!, status });

  it('ships only verified tracks under the public default', () => {
    expect(isAllowed(entry('verified'), 'verified')).toBe(true);
    expect(isAllowed(entry('identified'), 'verified')).toBe(false);
    expect(isAllowed(entry('unknown'), 'verified')).toBe(false);
  });

  it('never ships unknown tracks unless the policy is all', () => {
    expect(isAllowed(entry('identified'), 'identified')).toBe(true);
    expect(isAllowed(entry('unknown'), 'identified')).toBe(false);
    expect(isAllowed(entry('unknown'), 'all')).toBe(true);
    expect(allowedTrackIds('all')).toHaveLength(MUSIC_LEDGER.length);
  });

  it('parses HANZISTEP_MUSIC and rejects typos', () => {
    expect(parseMusicPolicy(undefined, 'verified')).toBe('verified');
    expect(parseMusicPolicy('', 'all')).toBe('all');
    expect(parseMusicPolicy('identified', 'verified')).toBe('identified');
    expect(() => parseMusicPolicy('everything', 'verified')).toThrow(/HANZISTEP_MUSIC/);
  });
});
