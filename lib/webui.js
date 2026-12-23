// Screenshots of xng's built-in web dashboard (`--http`), shown on the home
// page (the first one) and on /docs/web-ui. Files live in public/img/web-ui/;
// width and height are the image's own pixel size (2x screenshots).
export const WEBUI_SHOTS = [
  {
    id: 'overview',
    section: 'tour',
    src: '/img/web-ui/overview.webp',
    width: 2880,
    height: 1800,
    alt: 'xng dashboard: a world map with aircraft from HFDL and ADS-B, an AIS station, the entity table and the live message log',
    caption: 'One station decoding seven modes at once: HFDL and ADS-B aircraft and AIS stations on the map, everything heard in the table, the raw log underneath.',
  },
  {
    id: 'aircraft',
    section: 'tour',
    src: '/img/web-ui/aircraft.webp',
    width: 2880,
    height: 1800,
    alt: 'xng dashboard with an ADS-B aircraft selected: popup with ICAO address, country, altitude, speed, track and squawk',
    caption: 'Pick an aircraft in the table or on the map: its popup shows the ICAO address, country, altitude, speed, track, squawk and message count.',
  },
  {
    id: 'message',
    section: 'tour',
    src: '/img/web-ui/message.webp',
    width: 2880,
    height: 1800,
    alt: 'xng dashboard message log filtered to ADS-C, with one VDL2 message opened to show its decoded JSON',
    caption: 'Filter the log and open any message to read everything xng decoded from it, here an ADS-C contract acknowledgment sent over VDL2.',
  },
  {
    id: 'radios',
    section: 'tour',
    src: '/img/web-ui/radios.webp',
    width: 2880,
    height: 1800,
    alt: 'xng dashboard SDR status panel listing each receiver with its mode, frequency, channels and last message, and the radiosonde band scan',
    caption: 'SDR status lists every receiver with its mode, frequency, channel count and last message, plus the radiosonde band scan.',
  },
  {
    id: 'airband',
    section: 'pages',
    src: '/img/web-ui/airband.webp',
    width: 2880,
    height: 1800,
    alt: 'xng airband page: four channel cards with level meters and squelch, two on air, and a table of recent transmissions with replay buttons',
    caption: '/airband: a card per channel with its level against the squelch, and every recent call with its length, peak, SNR, replay and WAV download.',
  },
];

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
