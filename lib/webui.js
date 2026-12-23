// Screenshots of xng's built-in web dashboard (`--http`), shown on the home
// page (the first one) and on /docs/web-ui. Files live in public/img/web-ui/;
// width and height are the image's own pixel size (2x screenshots).
export const WEBUI_SHOTS = [];

// Every page and data endpoint the dashboard port serves.
export const WEBUI_PAGES = [
  ['/', 'The live map, entity table, radio status and message log.'],
  ['/airband', 'Airband voice: channel meters, the scanner, recent calls with replay and transcripts, and listening in the browser. Appears with --mode airband.'],
  ['/sondes', 'Radiosondes: every balloon heard, its flight history, the landing prediction and a Skew-T plot. Appears with --mode sonde.'],
  ['/video', 'The live picture from an analog FPV video carrier. Appears with --mode analog-video.'],
];

export const WEBUI_API = [
  ['/api/state', 'Snapshot of everything on the page: entities, radios and the message log (?messages=0 leaves the log out). Its alerts list gathers emergencies from every mode: ADS-B 7500/7600/7700, AIS SART, MOB and EPIRB, distress calls and 406 MHz beacons.'],
  ['/api/messages?after=<id>', 'Only the log entries newer than <id>, oldest first (at most 500 per call).'],
  ['/api/radios', 'Health of each radio: sample rate achieved, dropped samples, USB overflows, decoder CPU and what it hears.'],
  ['/data/aircraft.json', 'Every live aircraft in the readsb / tar1090 format. tar1090, graphs1090 and VRS read it as is.'],
  ['/data/receiver.json', 'The xng version and receiver position, in the readsb format.'],
  ['/data/export.geojson · .gpx · .kml', 'Current positions and tracks of aircraft, vessels and beacons as GeoJSON, GPX or KML.'],
  ['/api/airframes', 'The Airframes feed: connected or not and why, transport and session.'],
  ['/api/airband · /api/sondes · /api/video', 'The data behind the airband, radiosonde and video pages.'],
];
