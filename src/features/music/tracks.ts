import { MUSIC_LEDGER } from './ledger';

/** Port of English Extension assets/musics/music-tracks.js. Files live in public/music/. */
export interface MusicTrack {
  id: string;
  title: string;
  src: string;
}

/**
 * Tracks this build may play. The list comes from the licence ledger, filtered
 * by the build's music policy (`HANZISTEP_MUSIC`, see vite.config.ts), so a
 * public build never offers a file whose rights are unproven.
 */
export const MUSIC_TRACKS: readonly MusicTrack[] = MUSIC_LEDGER.filter((entry) =>
  __MUSIC_TRACK_IDS__.includes(entry.id),
).map(({ id, title, file }) => ({ id, title, src: `/music/${file}` }));

/** Undefined when the build ships no music at all. */
export const DEFAULT_TRACK: MusicTrack | undefined = MUSIC_TRACKS[0];

export function findTrack(trackId: string): MusicTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === trackId) ?? DEFAULT_TRACK;
}
