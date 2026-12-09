// Every xng decoder mode, with how it compares to the established open tools.
// Single source for the landing page, /docs/modes and /docs/compare.
//
// Facts come from the xng repository at v0.35.1 (README, docs/notes/*.md,
// docs/notes/BENCHMARKS.md, bench/baselines.json) and, for radiosondes, the
// xng vs radiosonde_auto_rx comparison of 2 Dec 2026. Update this file when a
// mode, benchmark or Airframes ingest changes.

export const XNG_VERSION = '0.35.1';

// Validation ladder for the demodulator (the decode cores are all spec or
// oracle anchored).
//   offair:    decoded from real recordings or live radio
//   synthetic: decode core checked against spec or oracle vectors, demod only
//              against generated IQ so far
export const MATURITY = {
  offair: { label: 'off-air', mark: '●' },
  synthetic: { label: 'synthetic IQ', mark: '◐' },
};

// Where the decoded data can go on Airframes today.
export const FEED = {
  yes: 'Fed to Airframes',
  atc: 'Fed to the Airframes ATC network',
  partners: 'Never fed to Airframes (send it to ADS-B networks)',
  pending: 'No Airframes ingest yet',
  local: 'Local only, nothing to feed',
};

// How xng stands against the best open tool for the mode.
//   ahead:    measured ahead, or clearly does more on the same job
//   level:    measured within a few percent, or the same result
//   behind:   the comparable tool is clearly better today
//   unproven: no real-signal measurement yet
export const VERDICTS = {
  ahead: 'Ahead',
  level: 'Level',
  behind: 'Behind',
  unproven: 'Unproven',
};

export const GROUPS = [
  { id: 'datalink', title: 'Aircraft data links' },
  { id: 'satcom', title: 'Satellite' },
  { id: 'surveillance', title: 'Aircraft surveillance' },
  { id: 'navaid', title: 'Navigation aids' },
  { id: 'voice', title: 'Voice' },
  { id: 'maritime', title: 'Maritime and distress' },
  { id: 'weather', title: 'Weather balloons' },
  { id: 'other', title: 'Paging, rail, mesh, packet and time' },
];

export const MODES = [
  // ---------------------------------------------------------------- data links
  {
    flag: 'acars',
    name: 'VHF ACARS',
    spec: 'ARINC 618',
    group: 'datalink',
    band: '118–137 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'ACARS with the full application layer: ARINC 622 ADS-C, every FANS-1/A CPDLC element as readable text, D-ATIS, AFN logons and departure clearances, OOOI times, positions in free text, H1 weather observations, loadsheets, gates and stands, maintenance and engine reports, MIAM, OHMA, media advisories. Bit-error repair and multi-block reassembly.',
    vs: ['acarsdec', 'libacars'],
    verdict: 'level',
    measured: '16 CRC-good frames vs acarsdec 3.7’s 17 on the same off-air capture (94%).',
    wins: [
      'Reads far more of what is inside the message than acarsdec plus libacars: positions, OOOI times, weather, loadsheets, gates, maintenance and engine reports become fields, not text.',
      'Many channels from one capture through a polyphase channelizer (27× real time for 8 channels on an Apple M-series core), and the same radio can carry VDL2 or other modes.',
      'acarsdec-compatible JSON out, so existing pipelines keep working.',
    ],
    shortfalls: [
      'One frame behind acarsdec on the benchmark capture: the margin is the weakest burst.',
      'The ACARS benchmark is a single short capture; acarsdec has a decade of field use behind it.',
    ],
  },
  {
    flag: 'vdl2',
    name: 'VDL Mode 2',
    spec: 'ICAO Annex 10',
    group: 'datalink',
    band: '136.6–137 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'ACARS over AVLC, the AVLC link layer and XID (ground-station lists, locations, handoff parameters), and the ATN stack: X.25, CLNP (incl. compressed), COTP, ES-IS, IDRP, ACSE, protected CPDLC, Context Management logons and ADS-C v2, from tables compiled from the ICAO text.',
    vs: ['dumpvdl2', 'vdlm2dec'],
    verdict: 'ahead',
    measured: '44 frames vs dumpvdl2’s 41 (107%) on one off-air capture, 13 vs 12 on a second. On 60 real ATN packets both decode the same CPDLC and ADS-C.',
    wins: [
      'More frames than dumpvdl2 on both benchmark captures, and a CI gate keeps it that way.',
      'ATN CPDLC, CM and ADS-C v2 at dumpvdl2’s level, plus readable CPDLC phrases with arguments filled in ("CLIMB TO FL350").',
      'vdlm2dec stops at ACARS; xng decodes the whole ATN stack.',
    ],
    shortfalls: [
      'A few rare ATN fields stay numeric or hex (X.25 facility names, the variable tail of IDRP OPEN).',
      'dumpvdl2 has extras xng lacks: StatsD counters, a raw AVLC archive format, aircraft database enrichment on the console.',
    ],
  },
  {
    flag: 'hfdl',
    name: 'HFDL',
    spec: 'ARINC 635',
    group: 'datalink',
    band: '2.8–22 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'Squitters, logons with an aircraft-ID to ICAO cache, positions (plotted and merged with ADS-B, UAT and ACARS by ICAO), performance and frequency data, the over-the-air system table, ACARS with the full application layer.',
    vs: ['dumphfdl'],
    verdict: 'level',
    measured: '36 frames vs dumphfdl’s 37 (97%) on an off-air 21,931 kHz capture; decodes at 283× real time.',
    wins: [
      'HFDL positions land on the same map as ADS-B and UAT, merged by ICAO address.',
      'Same channels-per-capture design as the other modes, and the full ACARS application layer on top.',
    ],
    shortfalls: [
      'Misses the weakest 300 bps burst that dumphfdl gets (97% of its haul).',
      'The system table can be saved and loaded by the library but not yet from the command line.',
      'dumphfdl’s StatsD counters are finer grained than xng’s Prometheus metrics.',
    ],
  },
  // ---------------------------------------------------------------- satcom
  {
    flag: 'aero',
    name: 'Inmarsat Aero (L-band)',
    spec: 'Classic Aero',
    group: 'satcom',
    band: '1545–1547 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'P-channels at 600/1200 bps and 10.5 kbps, ACARS, ADS-C and CPDLC, log-on and log-off events, channel and call assignments, system-table broadcasts with satellite and beam, C-channel voice circuits (AMBE frames extracted).',
    vs: ['JAERO'],
    verdict: 'behind',
    measured: '600 bps and 10.5 kbps both decode real Inmarsat recordings. No frame-count benchmark against JAERO yet.',
    wins: [
      'Several Aero channels in one headless process; JAERO runs one channel per window.',
      'Log-ons, system tables and channel assignments come out as structured events, not just names.',
    ],
    shortfalls: [
      'The 600/1200 bps demod is a discriminator, about 2 dB less sensitive than JAERO’s coherent one.',
      'No voice audio: AMBE frames are extracted but not decoded, where JAERO with libaeroambe plays them.',
      'No off-air OQPSK capture in CI, and no head-to-head count.',
    ],
  },
  {
    flag: 'aero-c',
    name: 'Inmarsat Aero (C-band bursts)',
    spec: 'Classic Aero',
    group: 'satcom',
    band: 'C-band',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'R and T channel signal units from 600 and 1200 bps C-band feeder bursts, with ISUs reassembled across bursts into ACARS.',
    vs: ['JAERO'],
    verdict: 'unproven',
    measured:
      'Both public off-air 1200 bps burst recordings (JAERO’s samples) decode completely, every CRC good, and still decode with added noise. JAERO not yet run on the same files.',
    wins: [
      'Runs beside the L-band channels with the same outputs.',
      'Handles the spectrum inversion of C-band LNBs on its own, with no setting.',
    ],
    shortfalls: [
      'No 10.5 kbps burst decoding: the only public recording (an mp3) finds sync but no packet passes its CRC.',
      'No head-to-head with JAERO yet.',
    ],
  },
  {
    flag: 'std-c',
    name: 'Inmarsat STD-C / EGC',
    spec: 'Inmarsat-C',
    group: 'satcom',
    band: '1537–1542 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'NCS TDM frames, EGC SafetyNET and FleetNET messages with named services and priorities, the message’s geographic area turned into coordinates (rectangles, circles, NAVAREA/METAREA, coastal), multi-part reassembly, LES and ocean-region names.',
    vs: ['Scytale-C', 'stdcdec'],
    verdict: 'level',
    measured: 'Field-exact against the reference on an off-air EGC capture. No frame-count benchmark.',
    wins: [
      'Turns the EGC area address into machine-readable coordinates.',
      'Native on Linux and macOS, headless, many channels; Scytale-C is a Windows program.',
    ],
    shortfalls: [
      'Cold-start acquisition is weak without filtering ahead of the demod.',
      'A few control descriptors are named but not broken out, and the area geometry has not been seen on a real area-addressed capture.',
    ],
  },
  {
    flag: 'iridium',
    name: 'Iridium',
    spec: 'Iridium L-band',
    group: 'satcom',
    band: '1616–1626.5 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'Ring alerts with live satellite positions, broadcasts and time-location frames, ACARS over SBD with reassembly, pager messages, GSM signalling, voice-channel classification, IP frames, receiver location from ring-alert Doppler; the whole band in one capture.',
    vs: ['gr-iridium', 'iridium-toolkit'],
    verdict: 'ahead',
    measured: '758 CRC-good IDA frames vs gr-iridium’s 573 (132%) on a shared 300 s Airspy R2 capture.',
    wins: [
      'A third more frames than gr-iridium on the same recording.',
      'One process from IQ to decoded ACARS; gr-iridium plus iridium-toolkit is a GNU Radio flowgraph piped into Python.',
      'Locates the receiver from ring-alert Doppler.',
    ],
    shortfalls: [
      'The benchmark capture is 11 GB, too big to gate in CI; the demod is fenced by bit-exact oracle tests instead.',
      'No voice audio (AMBE is classified, not decoded), no IP session reassembly across frames, encrypted IP stays encrypted.',
    ],
  },
  // ---------------------------------------------------------------- surveillance
  {
    flag: 'adsb',
    name: 'Mode S / ADS-B',
    spec: '1090ES',
    group: 'surveillance',
    band: '1090 MHz',
    maturity: 'offair',
    feed: 'partners',
    decodes:
      'CPR positions (airborne and surface) with graduated position trust, velocity, squawk, Comm-B registers incl. ACAS RA and weather, target state and operational status, TIS-B/ADS-R tagging, SBS and Beast outputs; native 2.4 MS/s on an RTL-SDR.',
    vs: ['readsb', 'dump1090-fa'],
    verdict: 'level',
    measured: '164 frames vs readsb’s 167 (98%) at 2.4 MS/s, 161 vs dump1090-fa’s 162 (99%) at 2 MS/s, with 5 and 7 frames each of them misses.',
    wins: [
      'Finds frames readsb and dump1090-fa both miss, and decodes Comm-B registers field-exact against pyModeS.',
      'ADS-B shares a map with UAT, HFDL and ACARS positions, merged by ICAO address.',
    ],
    shortfalls: [
      'Still a few frames short of readsb on the same capture.',
      'No Mode A/C demod, and the Beast MLAT counter runs from the sample clock, not GPS.',
      'readsb plus tar1090, graphs1090 and mlat-client is a far more mature 1090 station; for a dedicated ADS-B feeder it is still the safer choice.',
    ],
  },
  {
    flag: 'uat',
    name: 'UAT 978',
    spec: 'DO-282B',
    group: 'surveillance',
    band: '978 MHz',
    maturity: 'offair',
    feed: 'partners',
    decodes: 'ADS-B downlink state vectors and FIS-B uplink text products (METAR, TAF, NOTAM, winds aloft), Reed-Solomon FEC.',
    vs: ['dump978-fa'],
    verdict: 'behind',
    measured: '879 CRC-good frames from real aircraft in a live 50 s capture; no count against dump978 on the same signal.',
    wins: ['UAT and 1090 aircraft merge on one map by ICAO address, from one program.'],
    shortfalls: [
      'FIS-B graphics (NEXRAD, TFR shapes) are named but not drawn.',
      'The live capture is not in CI, uplinks are hard-decision only, and there is no head-to-head with dump978.',
    ],
  },
  // ---------------------------------------------------------------- navaids
  {
    flag: 'dme',
    name: 'DME / TACAN',
    spec: 'receive only',
    group: 'navaid',
    band: '962–1213 MHz',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'X and Y pulse pairs, pair rate, the 1350 pp/s Morse ident, TACAN reference bursts, all 252 channels with their VOR/ILS pairing.',
    vs: ['gr-dme', 'OnAir'],
    verdict: 'ahead',
    measured: 'Off-air (Colmenar CNR VOR-DME, Daniel Estévez’s recording): ident CNR every time, channel 120X, 919 station pairs/s, matching an independent count. With noise added to that real recording it still finds 97% of pairs at 8 dB and reads the ident at 3 dB, within two points of the synthetic results. On identical synthetic IQ: 97% of pairs at 8 dB (gr-dme 46%, OnAir 0%), 5.3× less CPU than gr-dme.',
    wins: [
      'Much better weak-signal pair detection and ident than either open tool, at a fraction of the CPU.',
      'Ignores multipath echoes: on the real recording they used to triple the pair rate.',
    ],
    shortfalls: ['One real station so far. gr-dme and OnAir were compared only on synthetic IQ, not on the recording. These results need the fixes in xng PR #363, which ship in the next release.'],
  },
  {
    flag: 'vor',
    name: 'VOR',
    spec: 'receive only',
    group: 'navaid',
    band: '108–117.95 MHz',
    maturity: 'offair',
    feed: 'local',
    decodes: 'Radial by maximum-likelihood reference phase, Morse ident, station status (normal, no ident, test), calibrated C/N0.',
    vs: ['vortrack', 'voracious'],
    verdict: 'ahead',
    measured: 'On two real VORs (KLO, ARL, from voracious’ off-air recordings) the radials agree with voracious to within 1° and both idents are read. A real one-minute VOR IQ holds its radial to ±1–4°. On synthetic Annex 10 IQ it holds about 1° of radial error some 13 dB below where vortrack and voracious lose the radial.',
    wins: ['Works on signals about 13 dB weaker than the other open decoders.'],
    shortfalls: ['The real VOR signals are rebuilt from AM detector output, and the raw IQ comes from an unnamed station. No raw capture of a known VOR yet. Monitoring only, not for navigation. These results need the fixes in xng PR #363, which ship in the next release.'],
  },
  {
    flag: 'ils',
    name: 'ILS localizer and glideslope',
    spec: 'receive only',
    group: 'navaid',
    band: '108.1–111.95 · 328.6–335.4 MHz',
    maturity: 'offair',
    feed: 'local',
    decodes: 'DDM and SDM for localizer and glideslope, both carriers of two-frequency systems, Morse ident, status, C/N0.',
    vs: ['dumpils', 'voracious'],
    verdict: 'ahead',
    measured: 'On a real 110.70 MHz localizer (voracious’ off-air envelope) it reads DDM +0.129, against 0.128 from the envelope’s own tones. On identical synthetic 8-bit IQ the localizer DDM error is 0.006 at 42 dB-Hz, against 0.076 for dumpils and 0.077 for voracious, and the glideslope is similar.',
    wins: [
      'A coherent detector keeps noise out of the DDM: about ten times more accurate than dumpils on noisy signals, where its reading shrinks toward zero.',
      'Reads both carriers of two-frequency systems, from the same program as VOR and DME.',
    ],
    shortfalls: ['One real localizer, rebuilt from its envelope. No real glideslope recording yet. Monitoring only, not for navigation. These results need the fixes in xng PR #363, which ship in the next release.'],
  },
  // ---------------------------------------------------------------- voice
  {
    flag: 'airband',
    name: 'Airband voice',
    spec: 'AM / NFM',
    group: 'voice',
    band: '118–137 MHz and any AM/NFM voice',
    maturity: 'offair',
    feed: 'atc',
    decodes:
      'Many voice channels from one capture, a squelch that also listens for the AM carrier, scanner and mix streams, recordings (WAV or Opus), Icecast, listening in the browser, local or server transcripts, and the Airframes ATC network feed.',
    vs: ['RTLSDR-Airband'],
    verdict: 'ahead',
    measured:
      'All 23 calls (98% of their airtime) on a real 45-second London recording with 7 busy channels, vs RTLSDR-Airband 7.0.1’s 11 (54%) on the same file; no false opens on empty channels. With the noise raised 12 dB, xng still opens on all 13 strong calls and RTLSDR-Airband on 7.',
    wins: [
      'Hears weak calls by their carrier: a steady line in a 31 Hz FFT bin opens the squelch when the channel power is too close to the noise, so calls RTLSDR-Airband misses or chops into pieces come through whole.',
      'A reply from another station inside the hang time becomes its own transmission instead of merging into the call before it.',
      'Transcripts, an in-browser listening page and an ATC network feed built in, none of which RTLSDR-Airband has.',
      'Voice shares the radio and the process with the data modes.',
    ],
    shortfalls: [
      'Measured on one 45-second recording from one site; RTLSDR-Airband has years of use on thousands of feeders.',
      'No retune scanning (hopping one narrow radio across a wide band); xng covers a band from one wide capture instead.',
    ],
  },
  // ---------------------------------------------------------------- maritime
  {
    flag: 'ais',
    name: 'AIS',
    spec: 'ITU-R M.1371',
    group: 'maritime',
    band: '161.975 / 162.025 MHz (+ ch. 75/76)',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'NMEA AIVDM plus fields for types 1–27, Inland AIS and regional application messages (DAC 1, 200, 235, 250), SART/MOB/EPIRB distress tagging, long-range channels, own-ship AIVDO, an output filter, a coherent MLSE demod with interference cancellation.',
    vs: ['AIS-catcher'],
    verdict: 'behind',
    measured: '48 messages vs AIS-catcher’s 53 (91%) on a 5-minute off-air capture, with zero false decodes; 8.6× real time.',
    wins: [
      'AIS on the same radio and map as aircraft, with distress tagging and application-message fields.',
      'Never forged a frame on the benchmark: a looser search that would have found more was rejected because it invented MMSIs.',
    ],
    shortfalls: [
      'AIS-catcher still decodes about a tenth more on weak signals.',
      'Types 10, 15, 16, 25 and 26 are not field-decoded, and some regional application messages are identified but not decoded.',
    ],
  },
  {
    flag: 'navtex',
    name: 'NAVTEX',
    spec: 'CCIR 476 / SITOR-B',
    group: 'maritime',
    band: '518 / 490 kHz',
    maturity: 'offair',
    feed: 'pending',
    decodes: '4-of-7 characters, FEC-B time diversity, ZCZC framing, station and subject.',
    vs: ['fldigi', 'YaND'],
    verdict: 'level',
    measured: '29 frames, character-identical to fldigi and YaND on a real US Coast Guard message (CI floor 25).',
    wins: ['Headless NAVTEX beside other modes on an HF-capable radio.'],
    shortfalls: ['One off-air capture so far, and needs an SDR that tunes to 518 kHz.'],
  },
  {
    flag: 'dsc',
    name: 'DSC',
    spec: 'GMDSS, ITU-R M.493',
    group: 'maritime',
    band: 'MF/HF and VHF channel 70',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'Distress alerts, relays and acknowledgements, all-ships, individual, group and area calls with DX/RX diversity and error check, on MF/HF and VHF channel 70.',
    vs: ['vhf-dsc', 'YaDD', 'multimon-ng (no DSC)'],
    verdict: 'ahead',
    measured: 'In the next release (xng #340): all 5 real off-air channel 70 calls decode with a good error check, the same 5/5 vhf-dsc publishes, and an empty channel decodes nothing. Test calls decode 20/20 down to 4 dB.',
    wins: [
      'Both bands in one decoder: vhf-dsc is VHF only, YaDD MF/HF only, multimon-ng has no DSC.',
      'Distress relays and acknowledgements carry the MMSI in distress, position and time.',
    ],
    shortfalls: ['MF/HF has only been checked on generated IQ: no real MF/HF recording yet.'],
  },
  {
    flag: 'sarsat',
    name: 'COSPAS-SARSAT 406',
    spec: 'C/S T.001 and T.018',
    group: 'maritime',
    band: '406 MHz',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'First- and second-generation ELT, EPIRB and PLB messages with BCH error correction, beacon ID and position.',
    vs: ['dec406', 'AMSA decoder'],
    verdict: 'ahead',
    measured: 'In the next release (xng #340): a real EPIRB and both real second-generation recordings decode, matching dec406 bit for bit; all 114 AMSA compliance vectors match. Second generation still decodes at −14 dB, about 17 dB below dec406’s published threshold.',
    wins: [
      'Far more sensitive than dec406 on second-generation beacons.',
      'Beacon positions plot on the map beside aircraft and vessels.',
    ],
    shortfalls: ['Only three real beacon recordings so far.'],
  },
  {
    flag: 'vdes',
    name: 'VDES application messages',
    spec: 'ITU-R M.2092',
    group: 'maritime',
    band: '161.95 / 162.00 MHz',
    maturity: 'synthetic',
    feed: 'pending',
    decodes: 'ASM transport with source/destination MMSI and seven application payloads (met-hydro, persons on board, VTS, Inland static and voyage).',
    vs: [],
    verdict: 'unproven',
    measured: 'Payloads match pyais and gpsd field tables; demod on generated IQ only. No public VDES recording exists.',
    wins: ['No other open SDR decoder for VDES ASM that we know of.'],
    shortfalls: [
      'The radio side follows the older AIS-style link (GMSK 9600, HDLC); ITU-R M.2092 ASM is π/4-QPSK at 19.2 kbit/s with turbo FEC, so real transmissions would not decode until it is rebuilt.',
      'Never checked on a real VDES transmission: they are only on the air near test-bed shore stations and from VDES satellites.',
    ],
  },
  // ---------------------------------------------------------------- weather
  {
    flag: 'sonde',
    name: 'Radiosondes',
    spec: 'RS41, DFM, M10/M20, iMet, LMS6, Meisei, MRZ, MTS01',
    group: 'weather',
    band: '400–406 MHz, 1680 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'RS41 with calibrated temperature, humidity and pressure; DFM-06/09/17, M10, M20, iMet-4, iMet-54/50, LMS6-403, LMS6-1680, Meisei iMS-100 and RS-11G, MRZ-H1 and MTS01: serial, GPS position, altitude, speed, climb and time, fed to Airframes.',
    vs: ['radiosonde_auto_rx', 'rs1729 decoders'],
    verdict: 'level',
    measured: '119 of 119 RS41 frames on auto_rx’s own sample; soft-decision RS41 decodes 2.7 dB weaker signals than auto_rx; RS-11G 981 positions where auto_rx logged 584 on the same recording, all 584 matching.',
    wins: [
      'Soft-decision RS41 decoding holds on 2.7 dB weaker signals than auto_rx.',
      'Every type runs on every channel at once, and a band scan opens a decoder for each sonde it finds.',
      'Sondes share the radio with ACARS, VDL2, AIS and the rest; auto_rx needs one RTL-SDR per sonde (or a ka9q-radio or SpyServer host).',
      'One Rust process instead of rtl_fm, sox and C decoder pipelines.',
    ],
    shortfalls: [
      'No Vaisala RS92 yet, which auto_rx decodes (it needs its own GPS position solve).',
      'Calibrated weather only for RS41; the other types report position and time.',
    ],
  },
  // ---------------------------------------------------------------- other
  {
    flag: 'aprs',
    name: 'APRS / AX.25',
    spec: 'AFSK 1200',
    group: 'other',
    band: '144.39 / 144.80 / 145.825 MHz …',
    maturity: 'offair',
    feed: 'pending',
    decodes:
      'AX.25 UI frames and APRS positions (incl. compressed and Mic-E), weather, messages, status, objects, items, bulletins, queries and telemetry; every regional 2 m channel and the ISS in one window, with satellite tagging.',
    vs: ['Dire Wolf', 'multimon-ng'],
    verdict: 'ahead',
    measured:
      'WA8LMF TNC test CD, the standard APRS benchmark: 1038 and 1026 packets on tracks 1 and 2, against 1035 and 1020 for Dire Wolf at its best settings (1005 and 982 by default) and 958 and 533 for multimon-ng.',
    wins: [
      'Decodes more of the test CD than Dire Wolf at its best settings, using 11 slicers and checked bit repair.',
      'Listens to every regional APRS channel and the ISS at once, and tags packets heard through satellites.',
    ],
    shortfalls: ['Receive only: no digipeating, no iGate, no transmit. Dire Wolf is a full TNC.'],
  },
  {
    flag: 'pocsag',
    name: 'POCSAG paging',
    spec: 'ITU-R M.584',
    group: 'other',
    band: 'paging bands',
    maturity: 'offair',
    feed: 'pending',
    decodes:
      'Detects 512, 1200 and 2400 baud by itself, BCH and soft-decision error correction, messages across batches, numeric, alphanumeric and tone pages.',
    vs: ['multimon-ng', 'PDW'],
    verdict: 'level',
    measured:
      "Real recordings at all three rates (multimon-ng's test samples) give exactly the messages multimon-ng's own tests expect. With added noise the 512 baud message still decodes at 1 dB carrier-to-noise.",
    wins: [
      'Runs all three rates at once, so a channel needs no rate setting.',
      'Runs beside FLEX and the other modes on one radio, and reads scanner audio recordings too.',
    ],
    shortfalls: ['Measured on three short recordings; no long head-to-head against multimon-ng on live paging yet.'],
  },
  {
    flag: 'flex',
    name: 'FLEX paging',
    spec: 'FLEX',
    group: 'other',
    band: '929–932 MHz',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'Detects 1600, 3200 or 6400 bps from the sync word, BCH, alphanumeric, numeric and tone pages, joins pages split over frames, reads group calls, rejects off-air garbage.',
    vs: ['multimon-ng', 'PDW'],
    verdict: 'level',
    measured:
      "Recovers 50+ real alphanumeric pages from a 6400 bps US paging capture. On multimon-ng's 1600 bps Dutch P2000 recording it gives every page multimon-ng's own test expects, including pages split over two frames and group calls.",
    wins: [
      'Detects the rate itself, including 4-level 6400 bps, the speed most US paging actually uses.',
      'Joins pages split over frames and lists every pager a group call went to.',
    ],
    shortfalls: ['No long head-to-head against multimon-ng on live paging yet.'],
  },
  {
    flag: 'meshtastic',
    name: 'Meshtastic',
    spec: 'LoRa, sync 0x2B',
    group: 'other',
    band: '863–870 / 902–928 MHz',
    maturity: 'synthetic',
    feed: 'pending',
    decodes:
      'A native LoRa receiver (SF7–12, several spreading factors at once) and Meshtastic packets on the default keys: text, position, node info, telemetry, routing, traceroute, neighbor info, waypoints, map reports.',
    vs: ['Meshtastic nodes', 'gr-lora_sdr'],
    verdict: 'unproven',
    measured: 'LoRa coding matches gr-lora_sdr tables and published channel hashes; synthetic IQ down to −12 dB SNR.',
    wins: ['Hears several spreading factors and both mesh networks at once with no node hardware.'],
    shortfalls: [
      'Not yet checked on a real radio capture.',
      'Receive only and default keys unless you add your own; a $30 node joins the mesh, xng only listens.',
    ],
  },
  {
    flag: 'meshcore',
    name: 'MeshCore',
    spec: 'LoRa, sync 0x12',
    group: 'other',
    band: '863–870 / 902–928 MHz',
    maturity: 'synthetic',
    feed: 'pending',
    decodes: 'Adverts with Ed25519 signature check, group text on Public and hashtag channels, path, ack and trace packets.',
    vs: ['MeshCore nodes'],
    verdict: 'unproven',
    measured: 'Public channel hash matches the published value; synthetic IQ only.',
    wins: ['Same receiver as Meshtastic, so both networks come from one capture.'],
    shortfalls: ['Not yet checked on a real radio capture; hashtag key derivation unconfirmed.'],
  },
  {
    flag: 'ads-l',
    name: 'ADS-L',
    spec: 'EASA SRD860',
    group: 'other',
    band: '868 MHz',
    maturity: 'synthetic',
    feed: 'pending',
    decodes: 'i-Conspicuity frames (CRC-24 and XXTEA) with position and variable-resolution fields for light aircraft and drones.',
    vs: ['OGN receiver (rtlsdr-ogn)'],
    verdict: 'unproven',
    measured: 'Independent test vectors; demod on generated IQ only.',
    wins: ['Light aircraft and drones on the same map as airliners.'],
    shortfalls: ['ADS-L only: no FLARM, FANET or OGN tracker frames, which the OGN receiver handles. No real-RF check.'],
  },
  {
    flag: 'atcs',
    name: 'ATCS (rail)',
    spec: 'AAR Spec-200',
    group: 'other',
    band: '900 MHz band',
    maturity: 'synthetic',
    feed: 'pending',
    decodes: 'HDLC/LAPB frames and the Spec-200 address and header.',
    vs: ['ATCS Monitor'],
    verdict: 'behind',
    measured:
      'Tried on four real ATCS recordings: no frames yet. The on-air framing is not plain HDLC, and the radio link coding is not public.',
    wins: ['Runs on Linux and macOS beside the other modes.'],
    shortfalls: [
      "Can't decode real ATCS transmissions yet: the radio link coding (AAR S-5800) is needed. ATCS Monitor shows train and signal state.",
    ],
  },
  {
    flag: 'eot',
    name: 'EOT / HOT (rail)',
    spec: 'AAR S-9152',
    group: 'other',
    band: '457.9375 / 452.9375 MHz',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'End-of-train and head-of-train telemetry: brake-pipe pressure, motion, marker light, battery, unit ID, BCH check.',
    vs: ['PyEOT', 'EOTDecode'],
    verdict: 'level',
    measured:
      "All three bursts in PyEOT's real recording decode with a clean BCH check. With added noise every burst still decodes at 6 dB carrier-to-noise, most at 5 dB.",
    wins: [
      'Native and continuous, where the open decoders are Python scripts over recorded audio.',
      'Repairs one or two bad bits with the BCH code.',
    ],
    shortfalls: ['Checked on one public recording; no head-of-train (HOT) recording yet.'],
  },
  {
    flag: 'time',
    name: 'Time stations',
    spec: 'WWV, WWVH, CHU, BPM, RWM, WWVB, DCF77, MSF, JJY',
    group: 'other',
    band: '40–77.5 kHz and 2.5–20 MHz',
    maturity: 'offair',
    feed: 'local',
    decodes: 'Full time from WWV and WWVH (100 Hz code, told apart by their 1000 or 1200 Hz ticks), CHU (AFSK), WWVB, DCF77, MSF and JJY (40 and 60 kHz); minute marks from BPM and RWM. Each decode carries its SNR and, on a live SDR, how far your clock is from the station, with the radio path delay from your position.',
    vs: [],
    verdict: 'unproven',
    measured: 'On 25 KiwiSDR recordings: DCF77 3 of 3, MSF 3 of 3, WWVB 2 of 2, JJY 4 of 5, RWM and BPM 2 of 2 each (one BPM clock check within 5 ms of UTC). No head-to-head with another decoder yet.',
    wins: ['Nine stations in one decoder, and one 60 kHz channel hears WWVB, MSF and JJY together.', 'Checks your station clock against the broadcast, allowing for ground-wave or sky-wave delay.'],
    shortfalls: ['WWV and WWVH faded too often on short recordings to confirm many minutes; CHU was not heard on any recording, so it is checked on generated signals only. Recordings get no clock check.'],
  },
];

export const MODE_COUNT = MODES.length;

export const byGroup = (group) => MODES.filter((m) => m.group === group);

export const countBy = (key, value) => MODES.filter((m) => m[key] === value).length;
