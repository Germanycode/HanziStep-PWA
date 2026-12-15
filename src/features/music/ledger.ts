/**
 * Per-track licence ledger for the bundled background music (BUG-28).
 *
 * This file is the single source of truth: the music player's track list, the
 * build-time exclusion of unverified files and docs/MUSIC_LEDGER.md all follow
 * it. It has no imports so vite.config.ts can load it in Node.
 *
 * Status meanings:
 * - `verified`:   the project owner has checked the licence terms for this use
 *                 and keeps proof (download record or licence certificate).
 * - `identified`: source, author and licence were found from evidence, but the
 *                 owner has not yet confirmed redistribution rights.
 * - `unknown`:    nothing proves where the file came from. Never ship publicly.
 *
 * Only change a track to `verified` after recording the proof in
 * docs/MUSIC_LEDGER.md. A public build includes `verified` tracks only.
 */

export const MUSIC_STATUSES = ['verified', 'identified', 'unknown'] as const;
export type MusicStatus = (typeof MUSIC_STATUSES)[number];

export interface MusicLedgerEntry {
  id: string;
  title: string;
  /** File name inside public/music/. */
  file: string;
  /** First 16 hex characters of the file's SHA-256, to catch silent swaps. */
  sha256Prefix: string;
  status: MusicStatus;
  author: string | null;
  sourceUrl: string | null;
  licence: string | null;
  licenceUrl: string | null;
}

const PIXABAY_LICENCE = 'Pixabay Content License';
const PIXABAY_LICENCE_URL = 'https://pixabay.com/service/license/';
const THE_MOUNTAIN = 'The_Mountain (Pixabay user 3616498)';

function pixabay(
  id: string,
  title: string,
  file: string,
  sha256Prefix: string,
  sourceUrl: string,
): MusicLedgerEntry {
  return {
    id,
    title,
    file,
    sha256Prefix,
    status: 'identified',
    author: THE_MOUNTAIN,
    sourceUrl,
    licence: PIXABAY_LICENCE,
    licenceUrl: PIXABAY_LICENCE_URL,
  };
}

function unknown(id: string, title: string, file: string, sha256Prefix: string): MusicLedgerEntry {
  return {
    id,
    title,
    file,
    sha256Prefix,
    status: 'unknown',
    author: null,
    sourceUrl: null,
    licence: null,
    licenceUrl: null,
  };
}

export const MUSIC_LEDGER: readonly MusicLedgerEntry[] = [
  unknown('default', 'Background Music', 'music.mp3', '9b48fe444e8ee51c'),
  unknown('reading', 'Reading Music', 'reading-music.mp3', '992f5f33d3aacad8'),
  pixabay(
    'cosmic-study',
    'Cosmic Study',
    'the_mountain-cosmic-study-143288.mp3',
    '9fdae2984711c2a9',
    'https://pixabay.com/music/ambient-cosmic-study-143288/',
  ),
  pixabay(
    'geography-study',
    'Geography Study',
    'the_mountain-geography-study-141463.mp3',
    '47367235011d5b84',
    'https://pixabay.com/music/corporate-geography-study-141463/',
  ),
  pixabay(
    'government-study',
    'Government Study',
    'the_mountain-government-study-142302.mp3',
    '1654e97ff4078a65',
    'https://pixabay.com/music/modern-classical-government-study-142302/',
  ),
  pixabay(
    'natural-study',
    'Natural Study',
    'the_mountain-natural-study-141476.mp3',
    '8aed4a563cd526cc',
    'https://pixabay.com/music/modern-classical-natural-study-141476/',
  ),
  pixabay(
    'space-study',
    'Space Study',
    'the_mountain-space-study-146969.mp3',
    'e1485140931e5ba9',
    'https://pixabay.com/music/ambient-space-study-146969/',
  ),
  pixabay(
    'study',
    'Study',
    'the_mountain-study-513400.mp3',
    '62bf2fe852d5a661',
    'https://pixabay.com/music/beats-study-513400/',
  ),
  pixabay(
    'study-rock',
    'Study Rock',
    'the_mountain-study-rock-136978.mp3',
    '81b78366d9510d1e',
    'https://pixabay.com/music/rock-study-rock-136978/',
  ),
  pixabay(
    'study-vibe',
    'Study Vibe',
    'the_mountain-study-vibe-136087.mp3',
    '86a4b75cc2573721',
    'https://pixabay.com/music/modern-classical-inspirational-romantic-piano-136087/',
  ),
  pixabay(
    'universe-study',
    'Universe Study',
    'the_mountain-universe-study-141461.mp3',
    '9a0497e5f6ce3a70',
    'https://pixabay.com/music/beats-universe-study-141461/',
  ),
];

/**
 * Which tracks a build may ship. `verified` is the default for every
 * production build; `all` is for the owner's private local copy.
 */
export const MUSIC_POLICIES = ['verified', 'identified', 'all'] as const;
export type MusicPolicy = (typeof MUSIC_POLICIES)[number];

export function parseMusicPolicy(value: string | undefined, fallback: MusicPolicy): MusicPolicy {
  if (value === undefined || value === '') return fallback;
  if ((MUSIC_POLICIES as readonly string[]).includes(value)) return value as MusicPolicy;
  throw new Error(`HANZISTEP_MUSIC must be one of ${MUSIC_POLICIES.join(', ')}; got "${value}".`);
}

export function isAllowed(entry: MusicLedgerEntry, policy: MusicPolicy): boolean {
  if (policy === 'all') return true;
  if (policy === 'identified') return entry.status !== 'unknown';
  return entry.status === 'verified';
}

export function allowedTrackIds(policy: MusicPolicy): string[] {
  return MUSIC_LEDGER.filter((entry) => isAllowed(entry, policy)).map((entry) => entry.id);
}
