// SDR hardware compatibility, the single source for /hardware.
//
// Radio settings checked against the xng repository at v0.44.0: README
// ("Supported hardware", "Installing", "Building"), crates/xng-sdr (soapy.rs,
// airspy.rs, airspyhf.rs, file.rs), src/sdr_open.rs, src/sdr_args.rs,
// src/tuning.rs, the release workflow and the Dockerfile. Where the repo
// records no live run on a radio, the entry says so instead of guessing.
//
// Tuning ranges for radios xng reaches through SoapySDR (RTL-SDR, SDRplay,
// HackRF) are the makers' published figures, not something xng checks; they
// are flagged `makerSpec`. Update this file when xng gains a backend or
// records a new live validation.

// How far the xng repository vouches for a radio.
//   live:       the repo records xng decoding live signals on this radio
//   native:     xng has its own backend for it, no live run recorded
//   soapy:      named in xng's docs and reached through its SoapySDR module
//   unverified: any SoapySDR device should work; nobody has recorded a run
export const TIERS = {
  live: {
    label: 'Tested live',
    desc: 'The xng repository records live, off-air decoding on this radio.',
  },
  native: {
    label: 'Native backend',
    desc: 'xng talks to it directly and ships that backend in its releases. No live run is recorded in the repository yet.',
  },
  soapy: {
    label: 'Via SoapySDR',
    desc: 'Named in xng’s documentation and reached through the vendor’s SoapySDR module. No live run is recorded.',
  },
  unverified: {
    label: 'Should work',
    desc: 'xng opens any SoapySDR device, so these should work. Nobody has recorded testing them.',
  },
};

// Amazon links carry the Airframes affiliate tag, the same one
// docs.airframes.io/docs/hardware uses. Every product below is one that page
// already links; only add a listing you have checked is the real thing.
export const AMAZON_TAG = 'airframes05-20';
export const amazon = (asin) => `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`;

const kHz = 1e3;
const MHz = 1e6;
const GHz = 1e9;

// The chart's log frequency axis.
export const AXIS = { min: 10 * kHz, max: 6 * GHz };
export const AXIS_TICKS = [
  [10 * kHz, '10 kHz'],
  [100 * kHz, '100 kHz'],
  [1 * MHz, '1 MHz'],
  [10 * MHz, '10 MHz'],
  [100 * MHz, '100 MHz'],
  [1 * GHz, '1 GHz'],
  [6 * GHz, '6 GHz'],
];

// 0..1 along the log axis, clamped to it.
export function axisPos(hz) {
  const lo = Math.log10(AXIS.min);
  const hi = Math.log10(AXIS.max);
  const p = (Math.log10(Math.max(AXIS.min, Math.min(AXIS.max, hz))) - lo) / (hi - lo);
  return Math.round(p * 1e4) / 1e4;
}

export const RADIOS = [
  {
    id: 'rtlsdr',
    name: 'RTL-SDR',
    short: 'RTL-SDR',
    tier: 'live',
    selector: 'driver=rtlsdr',
    backend: 'SoapySDR',
    ranges: [[24 * MHz, 1766 * MHz, '24 MHz – 1.7 GHz']],
    makerSpec: true,
    specs: [
      ['Tunes', 'About 24 MHz to 1.7 GHz with the usual R820T2 / R860 tuner'],
      ['Sampling', '8-bit. xng holds it to 2.4 MS/s, where it stops dropping samples'],
      ['Select one', 'serial=00000001'],
    ],
    proof: 'Live off-air ACARS fed to Airframes end to end, and the 300-second VDL2 and ACARS benchmark captures at 2.4 MS/s.',
    best: 'The budget workhorse: ACARS, VDL2, AIS, ADS-B and airband voice. With an L-band antenna and LNA it also reaches Aero, STD-C and Iridium.',
    caveat: 'Too narrow for most of the Iridium band, all four AIS channels at once, or the whole sonde band. On Windows it needs the WinUSB driver from Zadig.',
    buy: [
      ['RTL-SDR Blog V4', 'B0CD745394'],
      ['V4 with dipole antenna kit', 'B0CD7558GT'],
      ['Nooelec NESDR SMArt v5', 'B01HA642SW'],
    ],
  },
  {
    id: 'airspy-mini',
    name: 'Airspy Mini',
    short: 'Airspy R2 / Mini',
    chart: false,
    tier: 'live',
    selector: 'driver=airspy',
    backend: 'Native (libairspy)',
    specs: [
      ['Tunes', '24 MHz to 1.75 GHz'],
      ['Sampling', '12-bit at 3 or 6 MS/s'],
      ['Gain', 'Native backend: linearity=0..21, sensitivity=0..21 or individual lna, mixer and vga stages override --gain.'],
      ['Extras', 'serial=<hex> picks a unit, bias=1 powers an LNA. Since v0.44.0 ppm= corrects the tuning for the radio’s clock error: a carrier that reads N ppm high needs ppm=-N'],
    ],
    proof: 'Off-air ACARS at 6 MS/s.',
    best: 'Wide captures on a small budget: 4.8 MHz of airband voice in one go, or most of the 400–406 MHz sonde band.',
    caveat: 'On Windows and in the Docker image it runs through SoapySDR instead of the native backend.',
  },
  {
    id: 'airspy-r2',
    name: 'Airspy R2',
    short: 'Airspy R2 / Mini',
    tier: 'live',
    selector: 'driver=airspy',
    backend: 'Native (libairspy)',
    ranges: [[24 * MHz, 1750 * MHz, '24 MHz – 1.75 GHz']],
    specs: [
      ['Tunes', '24 MHz to 1.75 GHz'],
      ['Sampling', '12-bit at 2.5 or 10 MS/s'],
      ['Gain', 'Native backend: linearity=0..21, sensitivity=0..21 or individual lna, mixer and vga stages override --gain.'],
      ['Extras', 'serial=<hex> picks a unit, bias=1 powers an LNA. Since v0.44.0 ppm= corrects the tuning for the radio’s clock error: a carrier that reads N ppm high needs ppm=-N'],
    ],
    proof: 'Wideband Iridium at 10 MS/s, the capture behind xng’s Iridium benchmark. Since v0.36.0 reading its samples at 10 MS/s takes about 3% of a core on an i5-8500T, down from 17%. In v0.37.0 live full-band Iridium on this radio ran on about one core of that machine with no dropped transfers. In v0.44.0 one R2 at 10 MS/s decoded 326 channels at once on it (122 ACARS, 40 VDL2, 164 airband voice) at 27% CPU.',
    best: 'The widest radio xng has been proven on. One 10 MS/s capture holds most of the Iridium band, ACARS and VDL2 together, or AIS channels A to D.',
    caveat: 'On Windows and in the Docker image it runs through SoapySDR instead of the native backend.',
  },
  {
    id: 'airspyhf',
    name: 'Airspy HF+ / Discovery',
    short: 'Airspy HF+',
    tier: 'native',
    selector: 'driver=airspyhf',
    backend: 'Native (libairspyhf)',
    ranges: [
      [9 * kHz, 31 * MHz, '9 kHz – 31 MHz'],
      [60 * MHz, 260 * MHz, '60–260 MHz'],
    ],
    specs: [
      ['Tunes', '9 kHz to 31 MHz, and 60 to 260 MHz'],
      ['Sampling', '768, 384, 256 or 192 kS/s, depending on firmware'],
      ['Gain', 'Hardware AGC, or an attenuator and preamp mapped onto --gain'],
      ['Extras', 'serial=<hex> picks a unit. No ppm= correction on this radio'],
    ],
    proof: null,
    best: 'The classic HFDL receiver. 768 kS/s divides cleanly into every xng HF and VHF channel rate. Also the natural fit for NAVTEX and the LF and HF time stations.',
    caveat: 'The backend ships in the Linux and macOS releases and, since v0.44.0, in the Docker images, but the repository records no live run on it the way it does for the Airspy R2 and Mini.',
  },
  {
    id: 'sdrplay',
    name: 'SDRplay RSP series',
    short: 'SDRplay RSP',
    tier: 'soapy',
    selector: 'driver=sdrplay',
    backend: 'SoapySDR',
    ranges: [[1 * kHz, 2 * GHz, '1 kHz – 2 GHz']],
    makerSpec: true,
    specs: [
      ['Tunes', '1 kHz to 2 GHz, per SDRplay'],
      ['Needs', 'SDRplay’s own API plus the SoapySDRPlay3 module'],
      ['Models', 'RSP1, RSP1A, RSP1B, RSP2, RSPduo, RSPdx and RSPdx-R2 are named; no per-model testing is recorded'],
      ['Gain', 'AGC, or gain.IFGR=20..59 and gain.RFGR=0..9 in --sdr. bias=1 powers an LNA'],
    ],
    proof: null,
    best: 'One radio from LF to L-band. xng’s HFDL examples use it, and the NAVTEX decoder was proven on SDRplay’s own IQ recording. Since v0.40.0 xng picks 6 MS/s by itself, where the RSP’s filter is 6 MHz wide.',
    caveat: 'That NAVTEX proof is a recording, not a live radio, and the v0.40.0 settings have not been run on a real RSP yet. No xng package bundles SDRplay’s proprietary API: install it yourself, or in Docker set XNG_SDRPLAY_LICENSE=accept and the container fetches it from SDRplay once you have accepted their license.',
  },
  {
    id: 'hackrf',
    name: 'HackRF One / HackRF Pro',
    short: 'HackRF One',
    tier: 'unverified',
    selector: 'driver=hackrf',
    backend: 'SoapySDR',
    ranges: [[1 * MHz, 6 * GHz, '1 MHz – 6 GHz']],
    makerSpec: true,
    specs: [
      ['Tunes', '1 MHz to 6 GHz, per Great Scott Gadgets'],
      ['Sampling', '8-bit. Since v0.40.0, when xng picks the rate it uses 8 MS/s or more (10 for Iridium), because the HackRF aliases below that. A rate you set yourself is used as given'],
      ['Gain', 'No AGC. xng sets the amplifier, LNA and VGA per mode, or use gain.AMP, gain.LNA and gain.VGA. bias=1 powers an active antenna'],
      ['Recordings', '.cs8 files replay directly'],
    ],
    proof: null,
    best: 'The only radio here that reaches C-band and the drone bands, and wide enough for the sonde band in one capture. At 10 MS/s it covers most of the Iridium band.',
    caveat: 'A native libhackrf backend is optional in source builds (--features hackrf). No live run is recorded: the v0.40.0 gain, filter and bias tee defaults came from user reports and have not been checked on a real HackRF yet. Tell us how it goes.',
    buy: [['Nooelec HackRF One bundle', 'B0BKJGKCDP']],
  },
  {
    id: 'others',
    name: 'LimeSDR, USRP, BladeRF and the rest',
    short: 'Other SoapySDR radios',
    chart: false,
    tier: 'unverified',
    selector: 'per its SoapySDR module',
    backend: 'SoapySDR',
    specs: [
      ['Tunes', 'Whatever the radio does'],
      ['Needs', 'The radio’s SoapySDR module installed'],
      ['Check', 'xng devices lists everything SoapySDR can see'],
    ],
    proof: null,
    best: 'Anything with a SoapySDR driver. xng reads the sample rates the device advertises and picks one that fits the mode.',
    caveat: 'Untested. xng only receives, so transmit-capable radios are used as receivers.',
  },
  {
    id: 'file',
    name: 'No radio at all',
    short: 'IQ recordings',
    chart: false,
    tier: 'live',
    tierLabel: 'Always works',
    selector: 'xng decode capture.cf32',
    backend: 'IQ file or stdin',
    specs: [
      ['Formats', 'cf32, cs16, cs8 and cu8, guessed from the extension'],
      ['Pipes', 'xng decode - reads IQ from standard input'],
      ['Needs', 'Nothing. No SDR libraries, no hardware'],
    ],
    proof: 'xng’s benchmarks and CI regression gates run on recorded IQ.',
    best: 'Trying xng before you buy anything, replaying a recorded night, or decoding IQ piped in from GNU Radio, rx_sdr or a KiwiSDR.',
    caveat: null,
  },
];

// Radios drawn on the tuning chart and used as matrix columns.
export const CHART_RADIOS = RADIOS.filter((r) => r.ranges);

// Where the signals are. `lane` staggers the chart labels so they don't
// collide at the crowded top end of a log axis. `live` lists the radios the
// xng repo records decoding this band live.
export const BANDS = [
  {
    id: 'lf',
    label: 'LF',
    lane: 0,
    lo: 40 * kHz,
    hi: 77.5 * kHz,
    range: '40–77.5 kHz',
    signals: 'Time stations: WWVB, DCF77, MSF, JJY',
    pick: 'Airspy HF+ or SDRplay. Proven on KiwiSDR captures so far, not on a local radio.',
    live: [],
  },
  {
    id: 'navtex',
    label: 'NAVTEX',
    lane: 0,
    lo: 490 * kHz,
    hi: 518 * kHz,
    range: '490 / 518 kHz',
    signals: 'NAVTEX',
    pick: 'Airspy HF+ or SDRplay. Proven on an SDRplay recording of real Coast Guard traffic.',
    live: [],
  },
  {
    id: 'hf',
    label: 'HF',
    lane: 0,
    lo: 2 * MHz,
    hi: 22 * MHz,
    range: '2–22 MHz',
    signals: 'HFDL, DSC, WWV, CHU and other HF time stations',
    pick: 'Airspy HF+ / Discovery at 768 kS/s, or an SDRplay. An RTL-SDR Blog V4 has HF coverage with the right driver. For an external Ham It Up use offset=125M and enter the actual HF channels.',
    gear: [
      ['MLA-30+ loop antenna', 'B0BRMY8P8B'],
      ['Ham It Up Plus upconverter', 'B076CYK8XZ'],
    ],
    live: [],
  },
  {
    id: 'vhf-air',
    label: 'VHF AIR',
    lane: 0,
    lo: 108 * MHz,
    hi: 137 * MHz,
    range: '108–137 MHz',
    signals: 'ACARS, VDL2, airband voice, VOR, ILS localizer',
    pick: 'Any RTL-SDR: a dozen ACARS channels from one dongle. An Airspy R2 holds ACARS and VDL2 in a single capture.',
    gear: [
      ['Tram 1411 discone antenna', 'B00QVNI1V0'],
      ['RTL-SDR Blog wideband LNA', 'B07G14Q6XX'],
    ],
    live: ['rtlsdr', 'airspy-r2'],
  },
  {
    id: 'marine',
    label: 'MARINE',
    lane: 1,
    lo: 144 * MHz,
    hi: 163 * MHz,
    range: '144–163 MHz',
    signals: 'AIS, VDES, APRS',
    pick: 'An RTL-SDR covers the two main AIS channels, and AIS shares it with VDES. Channels A to D at once need 8 MS/s or more, so an Airspy R2.',
    gear: [
      ['Shakespeare 5215-AIS antenna', 'B007SW9M3Y'],
    ],
    live: [],
  },
  {
    id: 'rail220',
    label: '220 MHz',
    lane: 2,
    lo: 220 * MHz,
    hi: 222 * MHz,
    range: '220–222 MHz',
    signals: 'ITC rail PTC (wayside status, base beacons, slot control)',
    pick: 'Any RTL-SDR: one dongle at 2.4 MS/s holds the common channel and the six nationwide wayside channels. Decoded from two real recordings so far, not yet from a live radio.',
    live: [],
  },
  {
    id: 'uhf',
    label: '400 MHz',
    lane: 0,
    lo: 328 * MHz,
    hi: 470 * MHz,
    range: '328–470 MHz',
    signals: 'Radiosondes, COSPAS-SARSAT, ILS glideslope, rail EOT',
    pick: 'An RTL-SDR watches part of the sonde band. 6 MS/s holds 400.6 to 405.4 MHz (Airspy Mini, HackRF, SDRplay) and an Airspy R2 holds all of it.',
    live: [],
  },
  {
    id: 'subghz',
    label: 'SUB-GHz',
    lane: 1,
    lo: 863 * MHz,
    hi: 932 * MHz,
    range: '863–932 MHz',
    signals: 'Meshtastic, MeshCore, FANET, ADS-L, ATCS, FLEX paging, drone control links',
    pick: 'An RTL-SDR. In Europe ADS-L and Meshtastic fit one dongle together.',
    live: [],
  },
  {
    id: 'adsb',
    label: '1090',
    lane: 2,
    lo: 962 * MHz,
    hi: 1213 * MHz,
    range: '962–1213 MHz',
    signals: 'Mode S / ADS-B, UAT 978, DME / TACAN',
    pick: 'An RTL-SDR at 2.4 MS/s with a 1090 antenna. ADS-B and UAT each take the whole capture, so they need a radio each.',
    gear: [
      ['ADSBexchange 1090 / 978 antenna', 'B089Q4BVCB'],
      ['RTL-SDR Blog ADS-B filtered LNA', 'B078TBG4H8'],
    ],
    live: [],
  },
  {
    id: 'lband',
    label: 'L-BAND',
    lane: 0,
    lo: 1525 * MHz,
    hi: 1680 * MHz,
    range: '1525–1680 MHz',
    signals: 'Inmarsat Aero, STD-C, Iridium, 1680 MHz sondes',
    pick: 'An L-band patch antenna and LNA on any of them. An RTL-SDR sees a slice of Iridium; an Airspy R2 at 10 MS/s sees most of the band.',
    gear: [
      ['Nooelec Inmarsat patch antenna', 'B07YYMVFQV'],
      ['Nooelec Iridium antenna bundle', 'B08FD2YPQT'],
      ['Nooelec SAWbird+ IR LNA', 'B07K1LW983'],
    ],
    live: ['airspy-r2'],
  },
  {
    id: 'ism24',
    label: '2.4 GHz',
    lane: 2,
    lo: 2400 * MHz,
    hi: 2483.5 * MHz,
    range: '2400–2483.5 MHz',
    signals: 'Drone Remote ID (Wi-Fi, Bluetooth), DJI DroneID, drone links and fingerprints, Bluetooth',
    pick: 'A radio that reaches 2.4 GHz and samples 10 to 20 MS/s: a HackRF, or a LimeSDR, USRP or BladeRF through SoapySDR. Remote ID alone needs no SDR: a Wi-Fi adapter in monitor mode or a Bluetooth sniffer feeds xng directly. These modes have been tested on recordings, not yet on a live radio.',
    live: [],
  },
  {
    id: 'cband',
    label: 'C-BAND',
    lane: 1,
    lo: 3.4 * GHz,
    hi: 4.2 * GHz,
    range: 'around 3.6 GHz',
    signals: 'Inmarsat Aero C-band bursts',
    pick: 'Out of reach for most of these radios without a downconverter. The decoder reads real 1200 bps burst recordings, but no radio has been run live here, so treat hardware advice as unknown.',
    live: [],
  },
  {
    id: 'ism58',
    label: '5.8 GHz',
    lane: 0,
    lo: 5.3 * GHz,
    hi: 5.95 * GHz,
    range: '5.3–5.95 GHz',
    signals: 'Analog FPV video, DJI DroneID, drone links, 5 GHz Wi-Fi Remote ID',
    pick: 'A HackRF (or another radio that reaches 6 GHz) at 10 to 20 MS/s. The FPV detector sweeps the band by retuning. Tested on recordings and generated signals, not yet on a live radio.',
    live: [],
  },
];

// Does a radio tune a band? 'yes' when one of its ranges holds the whole
// band, 'part' when it only overlaps, 'no' otherwise. Frequency reach only:
// it says nothing about sample rate or whether anyone has tried it.
export function coverage(radio, band) {
  let part = false;
  for (const [lo, hi] of radio.ranges) {
    if (lo <= band.lo && hi >= band.hi) return 'yes';
    if (lo < band.hi && hi > band.lo) part = true;
  }
  return part ? 'part' : 'no';
}

// How each way of installing xng reaches a radio.
export const PLATFORMS = [
  {
    name: 'Linux',
    kind: '.deb · tarball · x86_64 / arm64 / armhf',
    detail: 'SoapySDR plus both native Airspy backends are built in. The .deb pulls the runtime libraries for you; add your radio’s SoapySDR module if it is not already there.',
  },
  {
    name: 'macOS',
    kind: 'Apple Silicon',
    detail: 'The same build as Linux: SoapySDR and native Airspy. Install the libraries with brew install soapysdr airspy airspyhf.',
  },
  {
    name: 'Windows',
    kind: 'x86_64 zip · desktop installer',
    detail: 'Radios come through PothosSDR, which brings SoapySDR with its RTL-SDR, Airspy, HackRF and SDRplay modules. There are no native Airspy backends in the Windows build, and an RTL-SDR also needs Zadig.',
  },
  {
    name: 'Docker',
    kind: 'ghcr.io/airframesio/xng',
    detail: 'Ships SoapySDR with Debian’s standard module set. Since v0.44.0 the amd64, arm64 and armv7 images include the native Airspy HF+ backend (driver=airspyhf,serial=…). Every other radio, the Airspy R2 and Mini included, goes through SoapySDR. SDRplay radios work since v0.40.0: set XNG_SDRPLAY_LICENSE=accept after reading SDRplay’s license and the container downloads their API on first start.',
  },
];
