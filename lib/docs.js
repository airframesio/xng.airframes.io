// Single source of truth for the docs IA: sidebar groups, linear pager order,
// and the client-side search index. Keep `slug` in sync with the file in
// pages/docs/<slug>.js (the index page uses slug '').

export const DOCS_NAV = [
  {
    group: 'Start here',
    items: [
      { slug: '', title: 'Introduction', desc: 'What xng is and why it exists.' },
      { slug: 'install', title: 'Installation', desc: 'Prebuilt binaries, Docker, .deb, and building from source.' },
      { slug: 'quickstart', title: 'Quickstart', desc: 'From zero to decoded traffic in five minutes.' },
      { slug: 'web-ui', title: 'Web dashboard', desc: 'The live map, message log and radio status in your browser.' },
      { slug: 'examples', title: 'Common tasks', desc: 'Pick a job, run one command and check the result.' },
      { slug: 'migrate', title: 'Switch decoders', desc: 'Convert a command and keep existing listeners.' },
      { slug: 'atc-quickstart', title: 'ATC feeder quick start', desc: 'Your position and your SDRs in, a live ATC feed out.' },
      { slug: 'configuration', title: 'Configuration', desc: 'The station TOML file, sessions, and outputs.' },
    ],
  },
  {
    group: 'Reference',
    items: [
      { slug: 'modes', title: 'Modes & decoders', desc: 'Every signal xng can decode, band by band.' },
      { slug: 'compare', title: 'How xng compares', desc: 'Each mode against acarsdec, dumpvdl2, dumphfdl, JAERO, readsb, AIS-catcher, auto_rx and the rest.' },
      { slug: 'airband', title: 'Airband voice & ATC', desc: 'Voice channels, scanner, recordings, streaming, and the ATC network.' },
      { slug: 'inputs-outputs', title: 'Inputs & outputs', desc: 'SDRs and files in; Airframes, JSON, maps, and more out.' },
      { slug: 'cli', title: 'CLI reference', desc: 'Every subcommand and the flags that matter.' },
      { slug: 'architecture', title: 'Architecture', desc: 'The capture → decode → fan-out pipeline and the crate layout.' },
    ],
  },
  {
    group: 'Going further',
    items: [
      { slug: 'atc-feeding', title: 'Feed ATC to Airframes', desc: 'Put the ATC channels near you on atc.airframes.io.' },
      { slug: 'hfdl-observer', title: 'For HFDL Observer users', desc: 'Send HFDL to Observer and decide which program controls tuning.' },
      { slug: 'recipes', title: 'Recipes', desc: 'Copy-paste setups for common stations.' },
      { slug: 'troubleshooting', title: 'Troubleshooting', desc: 'When nothing decodes — and how to find out why.' },
    ],
  },
];

// Flattened, in reading order — used for the prev/next pager.
export const DOCS_ORDER = DOCS_NAV.flatMap((g) => g.items);

export const docHref = (slug) => (slug ? `/docs/${slug}` : '/docs');

export function pager(slug) {
  const i = DOCS_ORDER.findIndex((d) => d.slug === slug);
  return {
    prev: i > 0 ? DOCS_ORDER[i - 1] : null,
    next: i >= 0 && i < DOCS_ORDER.length - 1 ? DOCS_ORDER[i + 1] : null,
  };
}

// Lightweight search index: page title/desc plus notable terms & headings so a
// query like "iridium", "mqtt", or "deb" jumps straight to the right page.
export const SEARCH_INDEX = [
  {
    slug: 'web-ui', title: 'Web dashboard', desc: 'The live map, message log and radio status in your browser.',
    terms: 'web ui dashboard browser map http --http port 8080 8090 airwaves os leaflet maplibre openfreemap basemap style style-url raster tar1090 aircraft.json receiver.json geojson gpx kml export api state messages radios sdr status tabs trails layers message log filter chips airband sondes video receiver-pos aircraft-db beast-in iridium-satmap xng status security login reverse proxy',
  },
  {
    slug: 'examples', title: 'Common tasks', desc: 'Copy a working example and check the result.',
    terms: 'examples how to guide save log file jsonl acars vdl2 dashboard browser ais opencpn adsb beast hfdl scan selftest no hardware feed',
  },
  {
    slug: 'migrate', title: 'Switch decoders', desc: 'Convert a command and keep existing listeners.',
    terms: 'migration migrate converter convert legacy compatibility switch import dumpvdl2 acarsdec vdlm2dec dumphfdl observer acars_router acarshub acars hub readsb dump1090-fa ais-catcher rtl_ais auto_rx jaero iridium extern targets',
  },
  {
    slug: '',
    title: 'Introduction',
    desc: 'What xng is and why it exists.',
    terms: 'overview about one decoder aviation maritime radio stack next-generation rust open source mit apache drone drones remote id rid open drone id dji droneid ocusync wifi nan bluetooth ble ble5 long range coded phy fpv analog video pal ntsc drone-link drone-rf fingerprint expresslrs elrs fanet paraglider jaero dire wolf rtlsdr-airband dronesecurity opendroneid tshark wireshark rfuav fpv drone remote id dji droneid bluetooth fanet wifi pcap pcapng monitor mode bluetooth sniffer nrf52840 btsnoop wav audio drones video mjpeg wifi ble-sniff fpv-scan ble5-coded-only drone drone drones remote id dji droneid fpv analog video wifi bluetooth sniffer hackrf',
  },
  {
    slug: 'install',
    title: 'Installation',
    desc: 'Prebuilt binaries, Docker, .deb, and building from source.',
    terms: 'install download release tarball deb debian ubuntu apt docker ghcr cargo build source soapysdr libairspy cmake macos linux arm64',
  },
  {
    slug: 'quickstart',
    title: 'Quickstart',
    desc: 'From zero to decoded traffic in five minutes.',
    terms: 'quickstart getting started devices selftest scan survey tui listen first run rtl-sdr acars',
  },
  {
    slug: 'atc-quickstart',
    title: 'ATC feeder quick start',
    desc: 'Your position and your SDRs in, a live ATC feed out.',
    terms: 'atc quick start quickstart getting started feeder setup atc setup lat lon position location sdrs dongles two rtl-sdr serial rtl_eeprom sample rate 2048000 2400000 usb hub bandwidth channels auto station feeder pro my stations',
  },
  {
    slug: 'configuration',
    title: 'Configuration',
    desc: 'The station TOML file, sessions, and outputs.',
    terms: 'config configuration toml station station-id session outputs feed-airframes jsonl metrics http mqtt sbs beast nmea systemd service per-mode auto-suffix',
  },
  {
    slug: 'modes',
    title: 'Modes & decoders',
    desc: 'Every signal xng can decode, band by band.',
    terms: 'modes decoders rail itc ptc positive train control 220 mhz atcs eot drone drones remote id dji droneid fpv analog video bluetooth ble ble5 bt-classic fanet drone-link drone-rf airband voice atc acars vdl2 vdl mode 2 hfdl aero inmarsat satcom std-c egc iridium ais adsb mode s uat sonde radiosonde navtex flex sarsat dsc ads-l atcs aprs pocsag eot vdes cpdlc ads-c dme tacan vor ils localizer glideslope navaid meshtastic meshcore lora mesh ft8 ft4 wspr amateur ham weak signal wsjt-x time wwv chu feed ingest maturity',
  },
  {
    slug: 'compare',
    title: 'How xng compares',
    desc: 'Each mode against acarsdec, dumpvdl2, dumphfdl, JAERO, readsb, AIS-catcher, auto_rx and the rest.',
    terms: 'compare comparison versus itcmon openitc iridium-observatory vs benchmark benchmarks acarsdec libacars dumpvdl2 vdlm2dec dumphfdl jaero scytale-c stdcdec gr-iridium iridium-toolkit ais-catcher readsb dump1090 dump1090-fa dump978 radiosonde_auto_rx auto_rx rs41mod fldigi yand multimon-ng pdw dire wolf direwolf rtlsdr-airband gr-dme onair vortrack voracious dumpils gr-lora_sdr pyeot dec406 yadd atcs monitor ogn wins shortfalls ahead behind level unproven',
  },
  {
    slug: 'airband',
    title: 'Airband voice & ATC',
    desc: 'Voice channels, scanner, recordings, streaming, and the ATC network.',
    terms: 'airband voice atc tower ground approach am nfm squelch ctcss afc scanner scan mix record recording wav ogg opus icecast udp listen browser rtl_airband rtlsdr-airband feed atc login liveatc',
  },
  {
    slug: 'atc-feeding',
    title: 'Feed ATC to Airframes',
    desc: 'Put the ATC channels near you on atc.airframes.io.',
    terms: 'atc feed feeding feeder airframes atc.airframes.io tower ground approach login nearby setup channels auto catalog systemd liveatc share stream station name station uuid my stations feeder pro leaderboard multiple sdrs usb',
  },
  {
    slug: 'inputs-outputs',
    title: 'Inputs & outputs',
    desc: 'SDRs and files in; Airframes, JSON, maps, and more out.',
    terms: 'inputs outputs sdr rtl-sdr airspy hf+ sdrplay hackrf soapysdr iq file extern json jsonl udp airframes prometheus metrics sbs beast nmea mqtt zmq quic feed gateway gsmtap web dashboard tar1090',
  },
  {
    slug: 'cli',
    title: 'CLI reference',
    desc: 'Every subcommand and the flags that matter.',
    terms: 'cli command line airframes-drones --airframes-drones hfdl-output --hfdl-output statsd --statsd bias bandwidth listen decode tui scan survey station status atc login devices iq-info ingest extern selftest flags gain mode channels center sample-rate wifi ble-sniff fpv-scan drone drones remote id bluetooth sniffer monitor mode',
  },
  {
    slug: 'architecture',
    title: 'Architecture',
    desc: 'The capture → decode → fan-out pipeline and the crate layout.',
    terms: 'architecture pipeline channelizer demod frame application layer message bus crates workspace rust capture sharing',
  },
  {
    slug: 'hfdl-observer',
    title: 'For HFDL Observer users',
    desc: 'Send HFDL to Observer and decide which program controls tuning.',
    terms: 'hfdl observer hfdlobserver dumphfdl replace in place of convert parameters options command line cheat sheet hfdl-output udp listener decoded json text system table systable statsd mpdu corrupted pdu raw frames kuupaork acarshub packet log iq stdin',
  },
  {
    slug: 'recipes',
    title: 'Recipes',
    desc: 'Copy-paste setups for common stations.',
    terms: 'recipes examples hfdl observer dumphfdl rail itc ptc train acars vdl2 hfdl iridium ais adsb feed airframes whole station multi mode replay iq file drone drones remote id dji droneid wifi ble-sniff fpv-scan bluetooth sniffer map',
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting',
    desc: 'When nothing decodes — and how to find out why.',
    terms: 'iridium telemetry metadata rs41 sondehub feeding quiet troubleshooting faq nothing decodes no devices gain sample rate channel rate antenna lna l-band soapysdr module permission usb error',
  },
];

export function searchDocs(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/);
  return SEARCH_INDEX.map((rec) => {
    const hay = `${rec.title} ${rec.desc} ${rec.terms}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (rec.title.toLowerCase().includes(t)) score += 5;
      else if (hay.includes(t)) score += 1;
    }
    return { rec, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.rec)
    .slice(0, 7);
}
