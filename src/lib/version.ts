// App version, compared on startup against the published version.json.
//
// IMPORTANT: public/version.json must always carry the exact same value.
// When the version changes, update BOTH files together and push them in
// the same push, otherwise every visitor is shown the update banner (or a
// real update is never announced).
export const APP_VERSION = '2.3.2'
