// The one London Living setting (specs/london-living-embed.md, section 6).
// Set LONDON_LIVING_URL to the public https address of the app and the live embed appears, with no other code change.
// While it is null, the page shows the recording only: no "Start the demo" button, no "Open full screen" link.
export const LONDON_LIVING_URL = null;

// The recording (under 60 s, captioned, synthetic data, approved by the owner before publication). null until it exists:
// { src, poster?, captions?, transcript }
export const LONDON_LIVING_RECORDING = null;
