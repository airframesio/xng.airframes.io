// Every xng decoder mode, with how it compares to the established open tools.
// Single source for the landing page, /docs/modes and /docs/compare.
//
// Facts come from the xng repository at v0.44.0 (README, docs/notes/*.md,
// docs/notes/BENCHMARKS.md, bench/baselines.json) and the benchmark tables in
// the pull requests that measured them. Update this file when a mode,
// benchmark or Airframes ingest changes.

export const XNG_VERSION = '0.44.0';

// The newest release with downloadable packages. Install commands use this
// so their file names exist. Set it equal to XNG_VERSION once that release
// is published; the "being released" notices then disappear.
export const RELEASE_VERSION = '0.43.2';
export const RELEASE_PENDING = RELEASE_VERSION !== XNG_VERSION;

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
  optin: 'Off by default. Fed to Airframes only when you turn it on, once the feed gateway lists the mode',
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
  { id: 'drones', title: 'Drones' },
  { id: 'bluetooth', title: 'Bluetooth' },
  { id: 'navaid', title: 'Navigation aids' },
  { id: 'voice', title: 'Voice' },
  { id: 'maritime', title: 'Maritime and distress' },
  { id: 'weather', title: 'Weather balloons' },
  { id: 'rail', title: 'Rail' },
  { id: 'amateur', title: 'Amateur HF weak signal' },
  { id: 'other', title: 'Light aircraft, paging, mesh, packet and time' },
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
      'ACARS with the full application layer: ARINC 622 ADS-C, every FANS-1/A CPDLC element as readable text, D-ATIS, AFN logons and departure clearances, OOOI times, position reports (free text, labels 16, 32 and 17, H1 *POS), weather requests, H1 weather observations, loadsheets, gates and stands, maintenance and engine reports including the standard Airbus AIDS reports, MIAM, OHMA, media advisories. Coherent demodulation, bit-error repair and multi-block reassembly.',
    vs: ['acarsdec', 'libacars'],
    verdict: 'ahead',
    measured:
      '18 CRC-good frames, the same as acarsdec 3.7, on the same off-air capture. With noise added to that capture xng keeps 17 where acarsdec keeps 12 (4 dB), 13 against 7 (2 dB) and 9 against 3 (0 dB).',
    wins: [
      'Holds weak signals acarsdec loses: about twice the frames once the carrier is within 2 dB of the noise.',
      'Reads far more of what is inside the message than acarsdec plus libacars: positions, OOOI times, weather, loadsheets, gates, maintenance and engine reports become fields, not text.',
      'Many channels from one capture through a polyphase channelizer, and the same radio can carry VDL2 or other modes.',
      'v0.36.0 reads four more message types as fields. On a sample of live Airframes traffic, label 16 positions went from 0 to 1,650 of 2,416 decoded and label 32 from 0 to 1,632 of 2,489.',
      'acarsdec-compatible JSON out, so existing pipelines keep working.',
    ],
    shortfalls: [
      'On the clean capture the two are level; the lead only shows once noise is added.',
      'The ACARS benchmark is a single short capture of one aircraft; acarsdec has a decade of field use behind it.',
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
      'Sharing a wide capture costs less than it did: v0.36.0 took a 5 minute, 10 MS/s Airspy R2 recording from 166 to 190 VDL2 frames (xng against its previous release).',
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
      'Squitters, logons with an aircraft-ID to ICAO cache, positions (plotted and merged with ADS-B, UAT and ACARS by ICAO), performance and frequency data, the over-the-air system table, ACARS with the full application layer. Since v0.38.0 it can stand in for dumphfdl: --hfdl-output sends dumphfdl’s own JSON or text to HFDL Observer, acars_router and acarshub.',
    vs: ['dumphfdl'],
    verdict: 'ahead',
    measured:
      '38 frames vs dumphfdl 1.7.0’s 37 on an off-air 21,931 kHz capture, and 198 vs 184 summed over six noise levels, at about half its CPU. On a second, weak 6661 kHz capture: 19 vs 18.',
    wins: [
      'More frames than dumphfdl on both benchmark captures, clean and with noise added, and CI gates keep it that way.',
      'Six channels from one capture: 52 frames in 1.24 s against dumphfdl’s 51 in 1.36 s.',
      'HFDL positions land on the same map as ADS-B and UAT, merged by ICAO address.',
      'Compatible with dumphfdl consumers after changing the command line: its JSON and text output, system table file, statsd counters and MPDU, corrupted-PDU and raw-frame records. On the two benchmark recordings every dumphfdl message has an xng message with the same fields and values, bar one weak frame, and HFDL Observer reads both the same way.',
    ],
    shortfalls: [
      'The margins are one frame on short captures, and each decoder still gets a frame or two the other misses.',
      'The dumphfdl-compatible output is not byte-identical: positions differ in the fourth decimal, keys are in alphabetical order, and there is no aircraft database enrichment or BaseStation format in it.',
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
      'P-channels at 600/1200 bps and 10.5 kbps with coherent demodulation, ACARS, ADS-C and CPDLC, log-on and log-off events, channel and call assignments, system-table broadcasts with satellite and beam, C-channel voice circuits (AMBE frames extracted).',
    vs: ['JAERO'],
    verdict: 'ahead',
    measured:
      'On JAERO’s own off-air samples: 36 messages vs JAERO’s 30 at 600 bps and 372 vs 366 at 10.5 kbps. With noise added xng stays ahead at every level (600 bps: 25 vs 8; 10.5 kbps: 220 vs 0, near each one’s limit), at about half JAERO’s CPU.',
    wins: [
      'More messages than JAERO on its own recordings, and it keeps decoding on weaker signals.',
      'Several Aero channels and all three rates in one headless process; JAERO runs one channel per window.',
      'Log-ons, system tables and channel assignments come out as structured events, not just names.',
    ],
    shortfalls: [
      'No voice audio: AMBE frames are extracted but not decoded, where JAERO with libaeroambe plays them.',
      'Measured on two recordings; 1200 bps has no off-air recording and is checked on generated signals only.',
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
      'Multiple STD-C carriers can share one receiver front end when they fit its bandwidth.',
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
      'Ring alerts, satellite positions, channel grants, sync responses, handoff candidates and time-location frames. Airframes accepts channel metadata separately from ACARS when the gateway advertises xng:iridium. Also decodes ACARS over SBD with reassembly, pager messages, GSM signalling, voice-channel classification, IP frames, receiver location from ring-alert Doppler; with wideband reception on an Airspy R2 at 10 MS/s.',
    vs: ['gr-iridium', 'iridium-toolkit', 'iridium-observatory'],
    verdict: 'ahead',
    measured:
      'On four raw Airspy R2 recordings xng 0.37.0 decodes more distinct CRC-good IDA frames than iridium-observatory 1.3.1 on each: 14,333 vs 14,034 on 30 minutes, and 1,471 vs 1,426, 1,015 vs 1,003 and 638 vs 635 on three 5-minute files. Earlier, 758 CRC-good IDA frames vs gr-iridium’s 573 on a shared 300 s capture.',
    wins: [
      'The dashboard distinguishes closed and inactive beams. The corrected time base covers the January 2026 ERA3 change.',
      'More frames than iridium-observatory on all four shared recordings, and more than gr-iridium on the earlier one.',
      'v0.37.0 has a new burst demodulator and one shared channelizer: against v0.36.0 on the same 5-minute recording it finds 989 distinct frames where there were 894, in 82 s of CPU where it took 1,242 s.',
      'Runs live on a wide capture: an Airspy R2 at 10 MS/s took about one core with no dropped transfers.',
      'One process from IQ to decoded ACARS; gr-iridium plus iridium-toolkit is a GNU Radio flowgraph piped into Python.',
      'Locates the receiver from ring-alert Doppler.',
    ],
    shortfalls: [
      'The gr-iridium count is from before v0.37.0, when about 15% of the frames xng reported were the same burst emitted twice. It has not been re-run with the new demodulator.',
      'The margins over iridium-observatory are 0.5 to 3%, on recordings from one station.',
      'The benchmark captures are too big to gate in CI; the demod is fenced by bit-exact oracle tests instead.',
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
    verdict: 'ahead',
    measured:
      '185 unique frames vs readsb’s 171 at 2.4 MS/s and 173 vs dump1090-fa’s 162 at 2 MS/s on the dump1090 test capture. On 20 s of quiet 1090 MHz it uses 0.24 s of CPU to readsb’s 0.26 s, with no false frames.',
    wins: [
      'More frames than readsb and dump1090-fa on the same capture, and far more on weak generated signals (326 of 400 at 10 dB, where readsb gets 90).',
      'Comm-B registers decode field-exact against pyModeS.',
      'ADS-B shares a map with UAT, HFDL and ACARS positions, merged by ICAO address.',
    ],
    shortfalls: [
      'On saturated traffic it costs about five times readsb’s CPU, and about 6 of readsb’s frames on the test capture are still missed.',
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
    maturity: 'synthetic',
    feed: 'partners',
    decodes: 'ADS-B downlink state vectors and FIS-B uplinks: text products (METAR, TAF, NOTAM, winds aloft), NEXRAD radar blocks, and TFR, AIRMET, SIGMET and special-use-airspace text and shapes as coordinates. Soft-decision demodulation with Reed-Solomon erasure decoding.',
    vs: ['dump978-fa'],
    verdict: 'ahead',
    measured: 'Same file into both decoders, 1,143 real off-air frames re-modulated with noise: level with dump978-fa at 12 dB and up (1,143 vs 1,141), then 1,143 vs 743 at 8 dB, 1,142 vs 52 at 6 dB and 919 vs 0 at 4 dB. About 4 dB more sensitive, no false frames from either. Not yet repeated on an antenna recording.',
    wins: [
      'Holds UAT frames about 4 dB deeper into the noise than dump978-fa on the same generated file.',
      'Decodes what is inside FIS-B uplinks (weather text, NEXRAD, TFR and airspace shapes); dump978-fa passes them on undecoded. Every one of the 720 NEXRAD blocks dump978’s older extractor prints for the sample is in xng’s output.',
      'UAT and 1090 aircraft merge on one map by ICAO address, from one program.',
    ],
    shortfalls: [
      'The head-to-head signal is generated from real frames, not recorded from an antenna: no public UAT IQ recording exists, and the new demodulator has not run on live radio yet.',
      'FIS-B graphics are in the JSON but not drawn on the dashboard, and products split across uplinks are not reassembled.',
      'dump978-fa uses less CPU; xng’s UAT demodulator runs at about 4 times real time.',
    ],
  },
  // ---------------------------------------------------------------- drones
  {
    flag: 'rid-wifi',
    name: 'Drone Remote ID over Wi-Fi',
    spec: 'ASTM F3411 / EN 4709-002, beacon and NAN',
    group: 'drones',
    band: '2.4 / 5 GHz Wi-Fi',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'Open Drone ID from Wi-Fi beacons, Wi-Fi NAN frames and the French beacon format: serial, position, height, speed, operator position and ID. Input from a pcap, a monitor-mode Wi-Fi adapter (xng wifi) or an SDR at 20 MS/s. Wi-Fi drones that send no Remote ID are named by maker from their network name. A drone-link session starts this decoder by itself on Wi-Fi channels where it sees traffic.',
    vs: ['Wireshark Open Drone ID dissector', 'opendroneid-core-c'],
    verdict: 'level',
    measured:
      'Seven captures, 3,383 beacons: every frame and field the same as tshark 4.2. On the real NAN sample xng and opendroneid-core-c accept the same 21 frames. From SDR IQ the receivers read real Parrot and Yuneec Wi-Fi (208 of 208, 1,627 of 1,645 and 558 of 858 frames with a good check).',
    wins: [
      'Three inputs, one result: a capture file, a Wi-Fi adapter in monitor mode or an SDR.',
      'Drones land on the same map as aircraft and vessels, with the operator’s position and spoofing checks (impossible jumps, an operator 50 km from the aircraft).',
      'Damaged frames are reported with what was wrong, where the reference drops them.',
    ],
    shortfalls: [
      'No Remote ID beacon has been received from SDR IQ yet: that path has only read other real Wi-Fi traffic and generated beacons.',
      'The real captures come from one ESP32 test transmitter, not from drones in flight.',
      'Live capture from a Wi-Fi adapter is Linux only.',
    ],
  },
  {
    flag: 'rid-bt',
    name: 'Drone Remote ID over Bluetooth',
    spec: 'ASTM F3411 / EN 4709-002, Bluetooth 4 and 5',
    group: 'drones',
    band: '2402 / 2426 / 2480 MHz',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'Open Drone ID in Bluetooth 4 legacy and Bluetooth 5 long-range advertisements, from sniffer and phone captures (pcap, pcapng, btsnoop; file, pipe or stdin) and, for Bluetooth 4, from SDR IQ on an advertising channel. Counts the broadcasts it missed from the message counter.',
    vs: ['opendroneid-core-c', 'Mattbusel/remoteid'],
    verdict: 'level',
    measured:
      'On the public long-range sniffer capture: 244 of 244 good frames with identical payloads, and the same accept or reject as opendroneid-core-c on every one. Side by side with remoteid on two captures: 225 and 188 frames, every one identical.',
    wins: [
      'Reads sniffer captures, phone logs and SDR IQ with one tool, and puts the drone on the map.',
      'Reassembles long-range reports that a Bluetooth controller splits in two.',
    ],
    shortfalls: [
      'The Bluetooth 4 captures are generated, not recorded: no public off-air Bluetooth 4 Remote ID capture was found.',
      'From SDR IQ it is Bluetooth 4 only and checked on generated signals; long range from IQ is the ble5 mode.',
    ],
  },
  {
    flag: 'dji-droneid',
    name: 'DJI DroneID',
    spec: 'OcuSync broadcast and Wi-Fi element',
    group: 'drones',
    band: '2.4 / 5.8 GHz',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'DJI’s own broadcast, the one AeroScope reads: serial, drone position, height and velocity, pilot position and home point. OcuSync bursts from SDR IQ (10 MS/s or more) and the DroneID element in Wi-Fi beacons.',
    vs: ['DroneSecurity (RUB-SysSec)'],
    verdict: 'ahead',
    measured:
      'On the two public off-air recordings (Mini 2, Mavic Air 2): 14 of 14 bursts, against 8 of 14 for the DroneSecurity receiver. With noise added xng still decodes 10 of 10 at −8 dB; the reference decodes none below 10 dB.',
    wins: [
      'Decodes every burst in the public recordings and keeps going about 18 dB further into the noise than the reference receiver.',
      'Native and live, where the reference is an offline Python script.',
      'Drone and pilot both land on the shared map.',
    ],
    shortfalls: [
      'Two recordings of two drones; the noise is added white noise on strong captures.',
      'The Wi-Fi DroneID element is checked on generated beacons only.',
      'No channel hopping: a session watches the channels it is given, and needs a 10 MS/s radio.',
    ],
  },
  {
    flag: 'drone-link',
    name: 'Encrypted drone links',
    spec: 'receive only, no decoding',
    group: 'drones',
    band: '2.4 / 5.8 GHz, 868 / 915 MHz',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'Finds drone control and video links without decoding them: DJI OcuSync and Lightbridge, ExpressLRS at every packet rate, Crossfire, FrSky, FlySky, Spektrum, Yuneec, unknown hoppers and other OFDM video. Since v0.37.0 Wi-Fi and Bluetooth bursts are handed to the beacon and advertising decoders, so Remote ID and drones named by maker come out of the same pass.',
    vs: ['sdr-scanner', 'AerixRF', 'DragonSig'],
    verdict: 'unproven',
    measured:
      'All 19 off-air recordings of ten drones (Tampere University, in an anechoic chamber) are named in one pass: 15 by the link rules and 4, which fly over ordinary Wi-Fi and Bluetooth, by the hand-off. A plain energy detector alarms on 11. On newer DJI aircraft (DRFF-R2 set) 5 of 8 models were named with nothing changed and, after a rule for 30 kHz spacing, 13 of 13 further recordings. On 69 generated captures: 65 of 65 links named, no false alarm on Wi-Fi, Bluetooth, LTE or noise.',
    wins: [
      'Says which kind of link it is, not just that something is transmitting.',
      'Works on encrypted links and on drones that send no Remote ID.',
      'One pass covers the lot: Parrot and Yuneec drones on plain Wi-Fi or Bluetooth are named from their beacons and advertising without re-running the capture.',
    ],
    shortfalls: [
      'Four of the rules were written from those same 15 recordings, and the 30 kHz OcuSync rule from three DRFF-R2 aircraft, so those scores are fits, not blind tests. ExpressLRS, Crossfire, FrSky, FlySky and Spektrum have never met a real recording.',
      'None of the other tools could be run on a recording, so there is no head-to-head.',
      'On a second set (UCLA UAVSig, DJI Matrice 100) the drone video is found but not named Lightbridge, and the controller is missed: that receiver dropped samples, which breaks the packet clock the rules rely on.',
    ],
  },
  {
    flag: 'drone-rf',
    name: 'Drone RF fingerprinting',
    spec: 'receive only, no decoding',
    group: 'drones',
    band: '2.4 / 5.8 GHz',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'Names drones and controllers by make and model from how they transmit: chirp rate, symbol rate, OFDM symbol time, hop period and channel raster, matched against 45 built-in profiles for 37 devices. Add your own from one recording.',
    vs: ['RFUAV models'],
    verdict: 'unproven',
    measured:
      'RFUAV recordings of 37 drones and controllers: 42 of 45 held-out recordings identified (chance is 1 in 37), 42 with noise as strong as the recording added and 29 with 10 dB more.',
    wins: [
      'A make and model with no payload read, so it works on encrypted links.',
      'A classical detector with no trained model to ship, and new devices enrol from one recording.',
    ],
    shortfalls: [
      'The test seconds come from the same recording session and the same unit as the profile. Other sessions, distances and units will score lower, and that is not measured.',
      'No head-to-head: RFUAV publishes models for five DJI drones only, and they have not been run.',
      'Detections have no position, so they are listed, not mapped.',
    ],
  },
  {
    flag: 'fpv',
    name: 'Analog FPV detection',
    spec: 'PAL / NTSC on FM',
    group: 'drones',
    band: '5.8 GHz and 1.2 / 1.3 GHz',
    maturity: 'offair',
    feed: 'optin',
    decodes:
      'Finds analog FPV video transmitters and names the channel (bands A, B, E, F, R and more), PAL or NTSC, strength, and when each goes away. It checks that a carrier really is video by its line sync. Can sweep the whole band by retuning the radio.',
    vs: ['PortaPack Mayhem FPV Detect', 'RX5808 RSSI scanners'],
    verdict: 'unproven',
    measured:
      'One public off-air NTSC clip is detected as E7. Against models of the power-only rule the other scanners document, on generated scenes: finds video 3 dB weaker and reports none of the Wi-Fi, OFDM and bare-carrier scenes they all flag.',
    wins: [
      'Confirms video from the line sync, so Wi-Fi and other wide signals are not reported as drones.',
      'A detection links straight to the live picture when analog-video is running.',
    ],
    shortfalls: [
      'One real transmitter so far. The other scanners cannot run on a recording, so they were modelled from their documentation.',
      'Band scanning has only run against a simulated radio.',
    ],
  },
  {
    flag: 'analog-video',
    name: 'Analog video (FPV)',
    spec: 'PAL / NTSC on FM or AM',
    group: 'drones',
    band: '5.8 GHz and 1.2 / 1.3 GHz',
    maturity: 'offair',
    feed: 'local',
    decodes:
      'Locks to an analog FPV video carrier and shows the picture live in the dashboard, in color. Reports the standard, line rate, signal-to-noise and channel name, and recovers from dropped samples.',
    vs: ['SigDigger', 'SDRangel ATV', 'PySDR'],
    verdict: 'unproven',
    measured:
      'A real NTSC drone capture at 5925 MHz decodes to a full color picture. On generated signals the picture is cleaner than the reshape method the public decoders use at every noise level (PAL at 6 dB: 16.5 vs 12.6 dB PSNR), and it holds lock down to 3 dB.',
    wins: [
      'The drone’s own camera view in a browser tab, next to the map.',
      'Tracks the line timing, where the reshape method needs the sample rate to match exactly.',
    ],
    shortfalls: [
      'One real capture, NTSC only. SigDigger and SDRangel were not run: the comparison is against a reference written for the purpose.',
      'One carrier per capture, at the capture center.',
    ],
  },
  // ---------------------------------------------------------------- bluetooth
  {
    flag: 'ble',
    name: 'Bluetooth LE advertising',
    spec: 'LE 1M PHY',
    group: 'bluetooth',
    band: '2402 / 2426 / 2480 MHz',
    maturity: 'offair',
    feed: 'local',
    decodes:
      'Every legacy advertising packet: names, services, manufacturer data, appearance, transmit power, with tags for trackers, beacons, Remote ID and drone makers. Drones that advertise by name (Parrot and others) are reported as drone sightings, from an SDR or from a sniffer dongle with xng ble-sniff.',
    vs: ['ice9-bluetooth-sniffer', 'gr-bluetooth'],
    verdict: 'unproven',
    measured:
      'An off-air recording decodes 3 of 3 packets (a CI gate), and tshark agrees with xng on every field of 51 packets. A real Parrot Mambo is named from its advertising, 16 of 16 frames on each of three channels.',
    wins: ['Bluetooth devices in a table on the same dashboard as everything else, with drones picked out.'],
    shortfalls: [
      'No head-to-head with another SDR receiver, so its sensitivity is not compared.',
      'The one real recording is strong and short.',
    ],
  },
  {
    flag: 'bt-classic',
    name: 'Bluetooth Classic',
    spec: 'BR baseband',
    group: 'bluetooth',
    band: '2402–2480 MHz',
    maturity: 'synthetic',
    feed: 'local',
    decodes: 'Finds the access code of any piconet without knowing an address, reads packet headers, recovers the upper address part, and decodes FHS packets and inquiry responses (address, device class, name).',
    vs: ['gr-bluetooth', 'Ubertooth (libbtbb)'],
    verdict: 'unproven',
    measured: 'libbtbb reads back all 17 packets xng’s encoder writes. Generated signals only: 75 of 75 access codes at 30 dB.',
    wins: ['Runs on an ordinary SDR beside the other modes; no Ubertooth needed.'],
    shortfalls: ['No off-air Bluetooth Classic recording has been decoded, and it is 2 to 3 dB less sensitive than the BLE receiver.'],
  },
  {
    flag: 'ble5',
    name: 'Bluetooth 5 long range',
    spec: 'Extended advertising, LE Coded PHY',
    group: 'bluetooth',
    band: '2402–2480 MHz',
    maturity: 'synthetic',
    feed: 'local',
    decodes:
      'The advertising a Bluetooth 4 receiver cannot see: LE Coded (S=2, S=8), LE 1M and LE 2M extended advertising on every channel in the capture, chained data put back together, and Remote ID over long range as drone tracks. xng ble-sniff reads the same from an nRF52840 or TI sniffer.',
    vs: ['Blue Dragon', 'Sniffle', 'nRF Sniffer'],
    verdict: 'unproven',
    measured:
      'Parsing agrees with tshark 4.2.2 on all 400 packets of a test corpus. A real nRF Sniffer capture of long-range Remote ID gives the same 244 good packets the sniffer passed and 225 drone messages. From IQ, generated signals only: S=8 decodes fully at −1 dB.',
    wins: ['Long-range Remote ID without a dedicated sniffer, when the capture is wide enough.', 'Sniffer captures go through the same decoder and outputs.'],
    shortfalls: [
      'No real IQ has been demodulated yet.',
      'It does not retune to follow a packet to its secondary channel, so a narrow capture sees advertisers but often not their payloads.',
      'LE 2M loses about a tenth of packets even on strong signals.',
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
    feed: 'yes',
    decodes: 'X and Y pulse pairs, pair rate, the 1350 pp/s Morse ident, TACAN reference bursts, all 252 channels with their VOR/ILS pairing.',
    vs: ['gr-dme', 'OnAir'],
    verdict: 'ahead',
    measured: 'Off-air (Colmenar CNR VOR-DME, Daniel Estévez’s recording): ident CNR every time, channel 120X, 919 station pairs/s, matching an independent count. With noise added to that real recording it still finds 97% of pairs at 8 dB and reads the ident at 3 dB, within two points of the synthetic results. On identical synthetic IQ: 97% of pairs at 8 dB (gr-dme 46%, OnAir 0%), 5.3× less CPU than gr-dme.',
    wins: [
      'Much better weak-signal pair detection and ident than either open tool, at a fraction of the CPU.',
      'Ignores multipath echoes: on the real recording they used to triple the pair rate.',
    ],
    shortfalls: ['One real station so far. gr-dme and OnAir were compared only on synthetic IQ, not on the recording.'],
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
    shortfalls: ['The real VOR signals are rebuilt from AM detector output, and the raw IQ comes from an unnamed station. No raw capture of a known VOR yet. Monitoring only, not for navigation.'],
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
    shortfalls: ['One real localizer, rebuilt from its envelope. No real glideslope recording yet. Monitoring only, not for navigation.'],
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
      'Since v0.44.0 airband shares a radio’s processing with ACARS, VDL2, Aero and STD-C: one Airspy R2 at 10 MS/s decoded 164 airband, 122 ACARS and 40 VDL2 channels at once at 27% CPU on a 6-core i5-8500T.',
    ],
    shortfalls: [
      'Measured on one 45-second recording from one site; RTLSDR-Airband has years of use on thousands of feeders.',
      'No retune scanning (hopping one narrow radio across a wide band); xng covers a band from one wide capture instead. Since v0.40.0 that capture can be 20 to 80 MS/s wide, with any channel spacing.',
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
      'NMEA AIVDM plus fields for types 1–27, Inland AIS and regional application messages (DAC 1, 200, 235, 250), SART/MOB/EPIRB distress tagging, long-range channels, own-ship AIVDO, an output filter, and three demodulators side by side (local phase, discriminator, coherent MLSE with interference cancellation).',
    vs: ['AIS-catcher'],
    verdict: 'ahead',
    measured:
      '87 messages on a 5-minute off-air capture in 1.18 s of CPU. On the same machine AIS-catcher v0.71 finds the same 87 with its model 2 in 1.96 s, and 80 at its default in 2.04 s. No false frames. The release before took 3.59 s on that machine.',
    wins: [
      'Every message AIS-catcher finds on the benchmark, at its default or with its model 2, with no setting to choose, in about 60% of its CPU.',
      'AIS on the same radio and map as aircraft, with distress tagging and application-message fields.',
      'No bit repair anywhere, and an energy check on every frame, so noise does not turn into ships.',
    ],
    shortfalls: [
      'One five-minute recording on one machine: AIS-catcher has years of field use and a much wider set of outputs.',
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
    feed: 'yes',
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
    feed: 'yes',
    decodes: 'Distress alerts, relays and acknowledgements, all-ships, individual, group and area calls with DX/RX diversity and error check, on MF/HF and VHF channel 70.',
    vs: ['vhf-dsc', 'YaDD', 'multimon-ng (no DSC)'],
    verdict: 'ahead',
    measured: 'All 5 real off-air channel 70 calls decode with a good error check, the same 5/5 vhf-dsc publishes, and an empty channel decodes nothing. Test calls decode 20/20 down to 4 dB.',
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
    feed: 'yes',
    decodes: 'First- and second-generation ELT, EPIRB and PLB messages with BCH error correction, beacon ID and position.',
    vs: ['dec406', 'AMSA decoder'],
    verdict: 'ahead',
    measured: 'A real EPIRB and both real second-generation recordings decode, matching dec406 bit for bit; all 114 AMSA compliance vectors match. Second generation still decodes at −14 dB, about 17 dB below dec406’s published threshold.',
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
    feed: 'yes',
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
    spec: 'RS41, RS92, DFM, M10/M20, iMet, LMS6, Meisei, MRZ, MTS01 and more',
    group: 'weather',
    band: '400–406 MHz, 1680 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'Every type radiosonde_auto_rx decodes: RS41 and RS92 (positions solved from the raw GPS with downloaded orbits), DFM-06/09/17, M10, M20, iMet-4, iMet-54/50, LMS6-403 and LMS6-1680, Meisei iMS-100 and RS-11G, MRZ-H1, MTS01, SRS-C50, WxR-301D and CF-06. Serial, GPS position, altitude, speed, climb and time, with weather for RS41, RS92, M10/M20, iMet-4, iMet-54 and Meisei and temperature for MTS01, fed to Airframes and SondeHub. Also the satellites in use, with each satellite’s signal strength, battery and board temperatures for iMet-54, the ozone instrument readings of RS92 (sent to SondeHub like auto_rx does) and satellites per GPS system for MTS01.',
    vs: ['radiosonde_auto_rx', 'rs1729 decoders'],
    verdict: 'ahead',
    measured:
      'On auto_rx’s own samples with the same noise added, xng needs less signal on every type compared: RS41 6.5 dB vs 9.1, M10 7.5 vs 8.9, M20 7.3 vs 8.6, DFM-09 6.2 vs 6.8, LMS6 4.5 vs 4.85, MTS01 10.1 vs 11.0, iMet-4 14.3 vs 18.9, iMet-54 6.4 vs 8.7, MRZ 7.9 vs 10.6, LMS6-1680 13.3 vs 14.3, RS-11G 12.2 vs 17.3 on a 5-minute excerpt (Eb/N0 where half of each decoder’s own clean frames decode). On clean recordings the frame counts are level or higher: RS-11G 1093 vs 585, iMS-100 1287 vs 1079, LMS6-1680 122 vs 118.',
    wins: [
      'Decodes weaker signals than auto_rx on all eleven types measured, by 0.3 to 5.1 dB.',
      'Every type runs on every channel at once, and a band scan opens a decoder for each sonde it finds.',
      'Sondes share the radio with ACARS, VDL2, AIS and the rest; auto_rx needs one RTL-SDR per sonde (or a ka9q-radio or SpyServer host).',
      'One Rust process instead of rtl_fm, sox and C decoder pipelines.',
    ],
    shortfalls: [
      'RS92-NGP, CF-06AH, HT03G, SRS-C34 and the WxR PN9 variant have no public recording and are checked on built frames only.',
      'No weather for LMS6 and only raw humidity for MTS01: their formats are not published and auto_rx has neither. RS92 positions need GPS orbits from the network or a file.',
      'auto_rx has years of flights behind it and the chase-car ecosystem around it; xng’s numbers come from short samples.',
    ],
  },
  // ---------------------------------------------------------------- rail
  {
    flag: 'atcs',
    name: 'ATCS',
    spec: 'AAR S-5800',
    group: 'rail',
    band: '900 MHz band',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'S-5800 radio frames with Reed-Solomon error correction, the packet header (source and destination addresses split into fields, railroad name, on-board device, priority, sequence numbers) and the message inside. 362 message labels are named and about 60 are split into named fields: health and malfunction reports, control point status, train location reports, radio and end-of-train status. Code line controls, indications and recalls decode to bits and to the bits that changed since the control point last reported, in four layouts including the ones Siemens equipment sends.',
    vs: ['ATCS Monitor'],
    verdict: 'unproven',
    measured:
      'No run against ATCS Monitor yet: it is closed-source Windows software. xng decodes 30 real frames with both checks good, from five scanner-audio recordings of two railroads, 15 of them outbound base station frames from ATCS Monitor’s own sample (15 of 15). 88% of generated bursts decode at 8 dB SNR, and nothing is lost with up to 2.7 kHz of tuning error. Real packets printed in three Siemens manuals decode and are kept as tests.',
    wins: [
      'Runs on Linux and macOS beside the other modes.',
      'Decodes code line controls, indications and recalls and reports which bits changed, with railroad names for 510 carriers.',
      'v0.37.0 names 362 message labels where v0.36.0 named 53, and reads the fields of about 60 of them.',
      'Since v0.39.0 it decodes base station (outbound) traffic as well as wayside replies, and CI gates all 30 real frames.',
    ],
    shortfalls: [
      'Reports bit numbers, not what each bit is. ATCS Monitor names every switch, signal and track circuit and draws a track diagram from its territory files.',
      'The new field layouts follow the 1993 revision of the message specification and none has met a real recording yet: the 30 real frames are code line indications, acknowledgements and vendor messages. All of them come from scanner audio; there is no off-air IQ recording yet.',
      'Not measured against ATCS Monitor on the same recordings.',
    ],
  },
  {
    flag: 'itc',
    name: 'ITC (rail PTC)',
    spec: 'Interoperable Train Control, 220 MHz radio',
    group: 'rail',
    band: '220–222 MHz',
    maturity: 'offair',
    feed: 'pending',
    decodes:
      'The radio network that carries Positive Train Control for North American railroads, new in v0.37.0. Wayside status with switch and signal states and what changed, base beacons with position and channels, time, and slot control with the remotes each base is serving, at half and full rate. Long unicast messages are joined from their fragments and the message envelope is read. Bases, wayside units and remotes show on a rail tab in the dashboard.',
    vs: ['itcmon', 'OpenITC'],
    verdict: 'ahead',
    measured:
      'Same recordings into all three. On a weak 3-second off-air clip: 15 CRC-good messages, against 10 for itcmon’s receiver and 6 for OpenITC, and every message either of them decodes xng decodes with the same bytes. On a clean 22-second clip all three decode the same 102 packets. With noise added to that clip xng still decodes all 102 at 10 dB, where itcmon and OpenITC decode none: about 6 dB and 7 dB more sensitive, with no wrong packet at any level.',
    wins: [
      'More messages than either open monitor on the weak recording, and about 6 dB deeper into the noise on the clean one.',
      'Reads the base control packet’s list of remotes being served, which neither reference’s published material does.',
      'Joins unicast fragments that arrive out of order and keeps interleaved ones apart.',
      'Runs on Linux, macOS and Windows beside the other modes, with a rail view in the dashboard.',
    ],
    shortfalls: [
      'Two short recordings, and the weak full-rate signals are the clean recording with computed noise, not a weak signal off the air. itcmon’s receiver ran under emulation, fed by our script and not by its own front end.',
      'Base beacons and unicast packets are checked on generated signals only: neither recording has one with a good CRC.',
      'Which bit is which switch or signal is a marked guess unless you supply the unit’s file, as with itcmon. Message bodies are given as bytes, not decoded, and can be encrypted by the railroad.',
      'No ATCS Monitor feed, which itcmon has.',
    ],
  },
  {
    flag: 'eot',
    name: 'EOT / HOT',
    spec: 'AAR S-9152 / S-5701',
    group: 'rail',
    band: '457.9375 / 452.9375 MHz',
    maturity: 'offair',
    feed: 'yes',
    decodes:
      'End-of-train telemetry (brake-pipe pressure, motion, marker light, battery condition and charge used, unit ID, BCH check, whether the packet came through a repeater) and head-of-train commands (status request, emergency).',
    vs: ['PyEOT', 'EOTDecode'],
    verdict: 'level',
    measured:
      "All three bursts in PyEOT's real recording decode with a clean BCH check. With added noise: 120 of 120 packets at 6 dB carrier-to-noise, 102 at 5 dB and 44 at 4 dB, with no wrong packet at any level and none from ten minutes of pure noise.",
    wins: [
      'Native and continuous, where the open decoders are Python scripts over recorded audio.',
      'Repairs one or two bad bits with the BCH code, and since v0.37.0 checks repaired packets harder, so noise no longer turns into trains: the same test gave three wrong packets before.',
      'Reads the two-way battery and chaining fields as the current standard lays them out, where the public decoders follow the older reading.',
    ],
    shortfalls: ['One public recording, three bursts long. Head-of-train commands have no public recording to check against.'],
  },
  // ---------------------------------------------------------------- other
  {
    flag: 'ft8',
    name: 'FT8',
    spec: 'WSJT-X FT8, 8-GFSK, LDPC (174,91)',
    group: 'amateur',
    band: '1.840–50.313 MHz (dial + 0.1–5 kHz)',
    maturity: 'offair',
    feed: 'pending',
    decodes:
      'Every 77-bit message type in each 15 second period: CQ calls, grid squares, signal reports, compound and hashed callsigns, contest and DXpedition forms, telemetry and free text. Works from receiver audio (the WAV files WSJT-X saves) or from an SDR, several bands at once.',
    vs: ['WSJT-X (jt9)', 'ft8_lib'],
    verdict: 'ahead',
    measured:
      '158 real 15 second recordings from 20 m and 40 m: xng 4,374 messages, WSJT-X jt9 at its deepest setting 4,110, ft8_lib 2,156, with xng ahead on all five sets. Each period decoded alone, with both decoders’ memory of earlier periods off: 4,119 against 3,838. CPU time 200 s against 399 s, memory 14 MiB against 70 MiB.',
    wins: [
      'More decodes than WSJT-X at half the CPU time and a fifth of the memory.',
      'Decodes two strong stations on one frequency, and looks for the replies it expects from stations just heard.',
    ],
    shortfalls: [
      'Measured on saved recordings only: no live test on a radio yet.',
      'Receive only, and spots are not uploaded to PSK Reporter. The lighter live setting decodes fewer than WSJT-X on one of the five sets.',
    ],
  },
  {
    flag: 'ft4',
    name: 'FT4',
    spec: 'WSJT-X FT4, 4-GFSK, LDPC (174,91)',
    group: 'amateur',
    band: '3.575–50.318 MHz (dial + 0.1–5 kHz)',
    maturity: 'offair',
    feed: 'pending',
    decodes: 'The faster contest sibling of FT8: the same 77-bit messages in 7.5 second periods, from receiver audio or an SDR.',
    vs: ['WSJT-X (jt9)', 'ft8_lib'],
    verdict: 'ahead',
    measured:
      '40 real recordings from one evening on 40 m: xng 197 messages, WSJT-X jt9 at its deepest setting 187, ft8_lib 148. Each period decoded alone with memory off on both sides: 188 against 187. CPU time 7.4 s against 10.0 s.',
    wins: ['More decodes than WSJT-X with less CPU time and a quarter of the memory.'],
    shortfalls: [
      'One set of recordings from one evening, and with memory off the lead is a single decode.',
      'No live test on a radio yet.',
    ],
  },
  {
    flag: 'wspr',
    name: 'WSPR',
    spec: 'WSPR-2, 4-FSK, K=32 convolutional code',
    group: 'amateur',
    band: '1.8366–50.293 MHz (dial + 1.4–1.6 kHz)',
    maturity: 'offair',
    feed: 'pending',
    decodes:
      'Propagation beacons: callsign, grid square and power from two-minute transmissions 6 Hz wide, down to about −30 dB. Plain, compound-callsign and six-character-locator messages, with drift and frequency tracking.',
    vs: ['WSJT-X (wsprd)'],
    verdict: 'ahead',
    measured:
      '102 real two-minute recordings of the 20 m slot from two receivers: xng 1,462 spots, WSJT-X wsprd 1,083 by default and 1,230 at its deepest setting. Each period decoded alone with memory off on both sides: 1,234 against 1,163. CPU time 265 s against 327 s for wsprd’s default and 1,206 s for its deepest.',
    wins: [
      'More spots than wsprd at any of its settings, for less CPU time than its fastest.',
      'Discounts symbols covered by a carrier or another station, searches each message from both ends, and finds weak repeats of beacons it has already heard.',
    ],
    shortfalls: [
      'Measured on saved recordings from one band and one day: no live test on a radio yet.',
      'Spots are not uploaded to WSPRnet yet, which is what most WSPR receivers are for. WSPR-15 and FST4W are not decoded.',
    ],
  },
  {
    flag: 'aprs',
    name: 'APRS / AX.25',
    spec: 'AFSK 1200',
    group: 'other',
    band: '144.39 / 144.80 / 145.825 MHz …',
    maturity: 'offair',
    feed: 'yes',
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
    feed: 'yes',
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
    feed: 'yes',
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
    feed: 'yes',
    decodes:
      'A native LoRa receiver (SF7–12, several spreading factors at once) and Meshtastic packets on the default keys: text, position, node info, telemetry, routing, traceroute, neighbor info, waypoints, map reports.',
    vs: ['Meshtastic nodes', 'gr-lora_sdr'],
    verdict: 'unproven',
    measured: 'The LoRa receiver decodes 14 of 14 frames of a real recording set (EPFL LoRaIQ) with matching payloads. LoRa coding matches gr-lora_sdr tables and published channel hashes; Meshtastic traffic itself only on synthetic IQ, down to −12 dB SNR.',
    wins: ['Hears several spreading factors and both mesh networks at once with no node hardware.'],
    shortfalls: [
      'No real Meshtastic traffic received yet; only the LoRa layer under it has met a real recording.',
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
    feed: 'yes',
    decodes: 'Adverts with Ed25519 signature check, group text on Public and hashtag channels, path, ack and trace packets.',
    vs: ['MeshCore nodes'],
    verdict: 'unproven',
    measured: 'Public channel hash matches the published value; MeshCore traffic on synthetic IQ only. The shared LoRa receiver decodes 14 of 14 frames of a real recording set (EPFL LoRaIQ).',
    wins: ['Same receiver as Meshtastic, so both networks come from one capture.'],
    shortfalls: ['No real MeshCore traffic received yet; hashtag key derivation unconfirmed.'],
  },
  {
    flag: 'ads-l',
    name: 'ADS-L',
    spec: 'EASA SRD860, Issue 1 and 2',
    group: 'other',
    band: '868.2 / 868.4 / 869.525 MHz',
    maturity: 'synthetic',
    feed: 'yes',
    decodes:
      'All three bands (M-band, O-band low and high data rate): Traffic, Status, Traffic Uplink and OGN diagnostics, scrambled or clear, with CRC-guided repair of up to two bits. Aircraft plot on the map by category. FANET frames on the same channels are reported too.',
    vs: ['OGN receiver (rtlsdr-ogn)'],
    verdict: 'unproven',
    measured:
      'Decodes a corpus from an independent Python transmitter value for value. A Traffic packet gets through 88% of the time at 10 dB Eb/N0 on the M-band and 99.8% at 12 dB. No off-air ADS-L recording exists yet.',
    wins: ['Light aircraft and drones on the same map as airliners.', 'Reads Issue 2 and all three bands, not only the M-band.'],
    shortfalls: [
      'Never checked on a real transmission or side by side with the OGN receiver: ADS-L is only on the air in Europe and no recording is public.',
      'No FLARM or OGN tracker frames, which the OGN receiver handles.',
    ],
  },
  {
    flag: 'fanet',
    name: 'FANET',
    spec: 'LoRa, sync 0xF1',
    group: 'other',
    band: '868.2 / 920.8 MHz',
    maturity: 'synthetic',
    feed: 'pending',
    decodes:
      'The open LoRa network of paraglider and hang glider instruments, UAV trackers and weather stations. All eleven frame types: tracking with aircraft type, ground tracking with distress states, names, messages, weather, landmarks, thermals and hardware info.',
    vs: ['OGN receiver', 'GXAirCom', 'SoftRF'],
    verdict: 'unproven',
    measured:
      'A 175-frame corpus from an independent encoder, sent over synthetic IQ in both zones: every frame decodes at −5 dB SNR and 88% at −7.5 dB, the LoRa chip’s own limit. No off-air FANET recording yet.',
    wins: [
      'Decodes all eleven frame types, where the firmware decoders it was compared with handle one to five.',
      'Needs no FANET hardware, and UAV trackers also show in the Drones view.',
    ],
    shortfalls: ['No real FANET signal received yet, and no side-by-side run against the OGN receiver or gr-lora_sdr.'],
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
