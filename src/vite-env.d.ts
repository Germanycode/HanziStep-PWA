/// <reference types="vite/client" />

/** App version from package.json, injected by Vite `define`. */
declare const __APP_VERSION__: string;

/** Music track ids this build may ship, from the licence ledger and `HANZISTEP_MUSIC`. */
declare const __MUSIC_TRACK_IDS__: readonly string[];
