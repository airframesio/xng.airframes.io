import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import DecoderConsole from '../components/DecoderConsole';
import Ticker from '../components/Ticker';
import CodeBlock from '../components/CodeBlock';
import TaskPicker from '../components/TaskPicker';
import { event } from '../lib/gtag';
import { useReveal } from '../lib/useFx';
import { MODE_COUNT, XNG_VERSION, RELEASE_VERSION, RELEASE_PENDING, countBy } from '../lib/modes';
import { GITHUB, RELEASES_URL, PLATFORMS, DOCKER } from '../lib/downloads';
import { WEBUI_SHOTS } from '../lib/webui';

const STATS = [
  [String(MODE_COUNT), 'Decoder modes from one binary'],
  ['1', 'SDR can watch many channels'],
  [String(countBy('verdict', 'ahead')), 'Modes rated ahead of the best open tool'],
  ['MIT', 'Or Apache-2.0 — permissive'],
];

const MODES = [
  { tag: 'ACARS', status: 'live', band: '118–137 MHz · VHF', title: 'VHF ACARS', desc: 'ARINC 618 with the deepest application layer around: ADS-C, every CPDLC element as text, D-ATIS and clearances, OOOI, positions, weather, loadsheets, gates, maintenance reports. Matches acarsdec on a clean capture and doubles it in noise.' },
  { tag: 'VDL2', status: 'live', band: '136.6–137 MHz · D8PSK', title: 'VDL Mode 2', desc: 'ACARS over AVLC and the full ATN stack: protected CPDLC, CM logons and ADS-C v2. Out-decodes dumpvdl2 frame for frame.' },
  { tag: 'HFDL', status: 'live', band: '2.8–22 MHz · HF', title: 'HFDL', desc: 'ARINC 635 squitters, logons, performance and frequency data, and positions merged with ADS-B on the map. Send dumphfdl-compatible JSON to HFDL Observer or ACARS Hub. Keep Observer’s decoder if it manages retuning.' },
  { tag: 'AERO', status: 'live', band: '1545–1547 MHz · L-band', title: 'Inmarsat Aero', desc: 'P-channels at 600/1200 bps and 10.5 kbps: ACARS, ADS-C, CPDLC, log-ons and system tables. Ahead of JAERO on its own recordings. C-band bursts too (aero-c).' },
  { tag: 'STD-C', status: 'live', band: '1537–1542 MHz · L-band', title: 'Inmarsat STD-C / EGC', desc: 'SafetyNET and FleetNET maritime safety text, with the broadcast area decoded to coordinates.' },
  { tag: 'IRIDIUM', status: 'live', band: '1616–1626.5 MHz · DQPSK', title: 'Iridium', desc: 'Ring alerts with live satellite positions, ACARS over SBD, pager, GSM signalling. Full-band reception needs a wideband radio. Check both ACARS and channel metadata when feeding Airframes.' },
  { tag: 'AIS', status: 'live', band: '161.975 / 162.025 MHz', title: 'AIS', desc: 'Types 1–27 with application messages and SART/MOB/EPIRB distress tagging. Every message AIS-catcher finds on the benchmark, in less CPU, with no false decodes.' },
  { tag: 'ADS-B', status: 'live', band: '1090 MHz · Mode S', title: 'Mode S / ADS-B', desc: 'CPR positions, Comm-B registers, ACAS RA, Beast and SBS out. 185 frames to readsb’s 171 on the dump1090 test capture.' },
  { tag: 'UAT', status: 'beta', band: '978 MHz', title: 'UAT 978', desc: 'ADS-B downlink and FIS-B weather text, NEXRAD and airspace shapes, merged with 1090 traffic on one map. About 4 dB more sensitive than dump978-fa on a generated test signal.' },
  { tag: 'DRONES', status: 'live', band: '2.4 / 5.8 GHz · Wi-Fi · Bluetooth', title: 'Drone Remote ID and DJI DroneID', desc: 'Open Drone ID over Wi-Fi beacons, Wi-Fi NAN and Bluetooth 4 and 5, plus DJI’s own DroneID: drone and pilot on the map. From an SDR, a Wi-Fi adapter or a Bluetooth sniffer. Feeding them to Airframes is off unless you turn it on.' },
  { tag: 'FPV', status: 'live', band: '5.8 GHz · 1.2 GHz · PAL / NTSC', title: 'FPV video and drone links', desc: 'Finds analog FPV transmitters and shows their picture live in the browser. Names encrypted control and video links by family, and drones by make and model from their RF alone. One drone-link pass also names drones that fly over ordinary Wi-Fi and Bluetooth.' },
  { tag: 'SONDE', status: 'live', band: '400–406 MHz · 1680 MHz', title: 'Radiosondes', desc: 'Scan for nearby weather balloons, including RS41 and RS92. Check time, position and altitude before enabling uploads.' },
  { tag: 'AIRBAND', status: 'live', band: '118–137 MHz · AM/NFM', title: 'Airband voice', desc: 'Many voice channels per radio, scanner, recordings, listening in the browser, transcripts and the Airframes ATC network. Found 23 of 23 calls where RTLSDR-Airband found 11.' },
  { tag: 'NAVAIDS', status: 'live', band: '108–118 · 329–335 · 962–1213 MHz', title: 'DME, VOR and ILS', desc: 'Receive-only monitoring, checked on real stations. On generated signals it holds a VOR radial 13 dB below other open decoders and finds DME pairs gr-dme misses.' },
  { tag: 'DISTRESS', status: 'live', band: '406 MHz · VHF ch. 70 · 518 kHz', title: 'SARSAT, DSC and NAVTEX', desc: 'First- and second-generation 406 MHz beacons, DSC distress calls on channel 70 and MF/HF, and NAVTEX safety broadcasts. Proven on real recordings, except MF/HF DSC, which has only been checked on generated signals.' },
  { tag: 'MESH', status: 'beta', band: '863–928 MHz · LoRa', title: 'Meshtastic, MeshCore and FANET', desc: 'A native LoRa receiver for both mesh networks and for FANET paraglider and UAV trackers: text, positions, node info, weather and telemetry.' },
  { tag: 'RAIL', status: 'live', band: '220 MHz · 450 MHz · 900 MHz', title: 'ITC, ATCS and EOT', desc: 'Three rail radio systems, each read from real recordings. ITC, the 220 MHz Positive Train Control network, is new in v0.37.0 and decodes more than itcmon and OpenITC on the same recordings. ATCS names 362 message types, from base stations and waysides alike, and EOT reads end-of-train telemetry.' },
  { tag: '+9', status: 'beta', band: 'packet · paging · Bluetooth · light aircraft · time', title: 'APRS, POCSAG, FLEX, Bluetooth, ADS-L, VDES, time', desc: 'More decoders on --mode. APRS out-decodes Dire Wolf on the WA8LMF test CD; paging and time stations read real recordings; Bluetooth Classic, Bluetooth 5, ADS-L and VDES are proven on generated signals so far.' },
];

const FEATURES = [
  { n: '01', name: 'One capture, many channels', desc: 'A single RTL-SDR can watch a dozen ACARS channels at once. Modes that share a band share the capture — no more one-dongle-per-decoder.', signal: 'polyphase channelizer' },
  { n: '02', name: 'One message model', desc: 'Every mode emits the same normalized message, so every output — console, JSON, Airframes, Prometheus, maps — works identically for all of them.', signal: 'xng-types' },
  { n: '03', name: 'Shared application layer', desc: 'ADS-C positions and CPDLC render as readable text whether the ACARS arrived over VHF, VDL2, HFDL, Aero, or Iridium SBD.', signal: 'ARINC 622 · CPDLC' },
  { n: '04', name: 'Feeds Airframes natively', desc: 'Per-decoder feeding with auto-suffixed station IDs, plus acarsdec, dumpvdl2 and dumphfdl-compatible output for existing listeners. Feeds report receiver health, including the time of the last message.', signal: '--feed-airframes' },
  { n: '05', name: 'Live maps, built in', desc: 'Run --http for a dark dashboard of aircraft, vessels and drones merged across modes, live analog drone video, and a drop-in tar1090 / AIS-catcher data API.', signal: '--http :8080' },
  { n: '06', name: 'Find signals for you', desc: 'Not sure what is receivable? xng scan and xng survey sweep the bands and print a ready-to-paste config. The TUI runs zero-config.', signal: 'scan · survey · tui' },
];

const BENCH = [
  { n: '14,333 : 14,034', name: 'Iridium vs iridium-observatory', desc: 'Distinct CRC-good frames on a 30-minute Airspy R2 recording, and ahead on three shorter ones. 758 to 573 against gr-iridium on an earlier capture.', signal: 'ahead' },
  { n: '185 : 171', name: 'ADS-B vs readsb', desc: 'Unique frames on the dump1090 test capture, at readsb’s CPU on quiet RF. Dense traffic still costs more.', signal: 'ahead' },
  { n: '38 : 37', name: 'HFDL vs dumphfdl', desc: '198 to 184 once noise is added, at about half the CPU. 19 to 18 on a second capture.', signal: 'ahead' },
  { n: '36 : 30', name: 'Inmarsat Aero vs JAERO', desc: 'Messages on JAERO’s own 600 bps recording; 372 to 366 at 10.5 kbps, and ahead at every noise level.', signal: 'ahead' },
  { n: '13 : 7', name: 'ACARS vs acarsdec', desc: 'Frames with the carrier 2 dB over the noise. Level at 18 each on the clean capture.', signal: 'ahead' },
  { n: '107%', name: 'VDL2 vs dumpvdl2', desc: '44 frames to 41 off-air, 13 to 12 on a second capture. CI keeps the floor.', signal: 'ahead' },
  { n: '1038 : 1035', name: 'APRS vs Dire Wolf', desc: 'WA8LMF test CD track 1, against Dire Wolf at its best settings (1005 by default).', signal: 'ahead' },
  { n: '23 : 11', name: 'Airband vs RTLSDR-Airband', desc: 'Calls found on a real 45-second London recording with seven busy channels.', signal: 'ahead' },
  { n: '14 : 8', name: 'DJI DroneID vs DroneSecurity', desc: 'Bursts decoded from the two public off-air recordings.', signal: 'ahead' },
  { n: '2.7 dB', name: 'RS41 vs auto_rx', desc: 'Weaker signals decoded on the same noisy files, and ahead on eight more sonde types.', signal: 'ahead' },
  { n: '87 : 87', name: 'AIS vs AIS-catcher', desc: 'Equal to its model 2 in 60% of the CPU, and 87 to 80 against its default.', signal: 'ahead' },
  { n: '15 : 10', name: 'ITC vs itcmon', desc: 'Messages from a weak off-air 220 MHz rail recording; OpenITC finds 6. Level at 102 each on a clean one, and about 6 dB ahead once noise is added.', signal: 'ahead' },
  { n: '30 of 30', name: 'ATCS vs ATCS Monitor', desc: 'Every real frame decodes, base station traffic included, with code line controls and indications read to bits. Not yet run against ATCS Monitor.', signal: 'unproven' },
];

const STEPS = [
  ['Install', 'On a 64-bit Pi, download the arm64 .deb from Releases first.', `sudo apt install ./xng-${RELEASE_VERSION}-arm64.deb`],
  ['See what is out there', 'Use a free RTL-SDR to find active channels.', 'xng scan --sdr driver=rtlsdr --modes acars,vdl2,ais'],
  ['Watch it live', 'Open the interactive TUI — message list, detail pane, spectrum, and waterfall, zero config.', 'xng tui --sdr driver=rtlsdr --mode acars'],
  ['Feed Airframes', 'Replace MY-ACARS with your station ID. Stop the TUI before reusing its radio.', 'xng listen --sdr driver=rtlsdr --mode acars -r 2400000 -c 131.5M --channels 131.550M --feed-airframes --station-id MY-ACARS'],
];

// One card per platform; the arch line names every architecture xng runs
// on, and the summary says which of them have prebuilt files.
const DOWNLOADS = [
  ...PLATFORMS.map((p) => ({
    platform: p.os,
    kind: p.arches.map((a) => a.arch).join(' · '),
    detail: p.summary,
    href: `/download#${p.os.toLowerCase()}`,
  })),
  { platform: 'Desktop app', kind: 'macOS · Windows · Linux', detail: 'Pick a radio or recording, pick a signal, watch the map, messages and spectrum. Same decoders as the CLI.', href: '/download#desktop' },
  { platform: 'Docker', kind: DOCKER.image, detail: `Multi-arch ${DOCKER.arches.replace(/ · /g, ' / ')} image, published on every release tag.`, href: '/download#docker' },
];

const DASHBOARD = [
  ['Every mode on one map', 'Aircraft from ADS-B, UAT, HFDL, ACARS and VDL2 merged by ICAO address, plus ships, drones and their pilots, balloons, beacons and satellites.'],
  ['A live message log', 'Every decoded message as it arrives. Filter by mode or text, and open any message to see the full decode.'],
  ['Radio health at a glance', 'Each radio, its mode, frequency and channels, with a dot that turns amber or red when it goes quiet.'],
  ['Pages for voice and balloons', 'Listen to airband channels in the browser, and follow radiosondes with flight history and landing predictions.'],
];

const LINKS = [
  { label: 'Read the docs', desc: 'Install, configure, and run a station — every mode, flag, and output explained.', href: '/docs', internal: true },
  { label: 'Source on GitHub', desc: 'The full Rust workspace, benchmarks, CI gates, and per-crate provenance.', href: GITHUB },
  { label: 'Airframes', desc: 'The open aviation and maritime data network xng feeds into.', href: 'https://airframes.io' },
];

export default function Home() {
  useReveal();
  const track = (action, label, category = 'cta') => () => event({ action, category, label, value: 1 });

  return (
    <>
      <Head>
        <link rel="icon" href="/favicon.svg" />
        </Head>

      <SiteNav />

      <main id="top">
        {/* ---------- hero ---------- */}
        <section className="hero">
          <div className="hero__grid container">
            <div className="hero__copy" data-reveal>
              <p className="hero__chip mono">
                <span className="dot dot--live" /> Open-source · Airframes · v{XNG_VERSION}{RELEASE_PENDING ? ' (releasing now)' : ''}
              </p>
              <h1 className="hero__title">
                One decoder for the <em>whole</em> radio stack.
              </h1>
              <p className="hero__sub">
                xng is a single native binary with {MODE_COUNT} decoder modes: ACARS, VDL2, HFDL,
                satcom, Iridium, AIS, ADS-B, drones, radiosondes, airband voice, navaids, mesh and more.
                It replaces a whole zoo of single-purpose tools with one capture, one message
                model and one set of outputs.
              </p>
              <div className="hero__cta">
                <Link className="btn btn--primary" href="/docs/quickstart" onClick={track('quickstart_click', 'hero')}>
                  Get started <span className="btn__arrow" aria-hidden="true">&rarr;</span>
                </Link>
                <Link className="btn btn--ghost" href="/download" onClick={track('download_click', 'hero')}>
                  Download
                </Link>
                <a className="btn btn--ghost" href={GITHUB} target="_blank" rel="noopener noreferrer" onClick={track('source_click', 'hero', 'outbound_link')}>
                  View source
                </a>
              </div>
              <div className="hero__platforms mono" aria-label="What it decodes">
                <span>ACARS</span>
                <span>VDL2</span>
                <span>HFDL</span>
                <span>SATCOM</span>
                <span>IRIDIUM</span>
                <span>AIS</span>
                <span>ADS-B</span>
                <span>SONDE</span>
                <span>AIRBAND</span>
                <span>DRONES</span>
                <span>+{MODE_COUNT - 10}</span>
              </div>
            </div>

            <div className="hero__stage" data-reveal style={{ '--d': '120ms' }}>
              <DecoderConsole />
            </div>
          </div>
        </section>

        <Ticker />

        {/* ---------- stats ---------- */}
        <section className="stats container" aria-label="xng at a glance">
          {STATS.map(([n, l], i) => (
            <div className="stats__item" key={l} data-reveal style={{ '--d': `${i * 70}ms` }}>
              <span className="stats__num mono">{n}</span>
              <span className="stats__label">{l}</span>
            </div>
          ))}
        </section>

        {/* ---------- what is xng ---------- */}
        <section className="section" id="about">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Why xng</p>
              <h2 className="section__title">
                Stop running a decoder <em>per mode</em>.
              </h2>
              <p className="section__lede">
                The radio-monitoring world is a patchwork of brilliant single-purpose tools —
                acarsdec, dumpvdl2, dumphfdl, JAERO, gr-iridium, AIS-catcher, dump1090, a drone receiver or three — each
                its own process, its own dongle, its own output format. xng collapses all of
                it into one tested, permissively-licensed application.
              </p>
            </header>
            <div className="feature-grid">
              <article className="feature" data-reveal>
                <span className="feature__n mono">→</span>
                <h3>Before</h3>
                <p>One SDR per decoder. Incompatible JSON. A different CLI and quirks for every mode. GPL all the way down.</p>
                <span className="feature__signal mono">a zoo of tools</span>
              </article>
              <article className="feature" data-reveal style={{ '--d': '70ms' }}>
                <span className="feature__n mono">→</span>
                <h3>After</h3>
                <p>One capture feeds many channels. One normalized message. One set of outputs that work for every mode at once.</p>
                <span className="feature__signal mono">one binary</span>
              </article>
              <article className="feature" data-reveal style={{ '--d': '140ms' }}>
                <span className="feature__n mono">→</span>
                <h3>And then some</h3>
                <p>A live web map, an interactive TUI, an auto-scanner, and native Airframes feeding the old tools never had.</p>
                <span className="feature__signal mono">next-generation</span>
              </article>
            </div>
          </div>
        </section>

        {/* ---------- modes ---------- */}
        <section className="modes section" id="modes">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Modes</p>
              <h2 className="section__title">
                Everything it can <em>hear</em>.
              </h2>
              <p className="section__lede">
                {countBy('maturity', 'offair')} of the {MODE_COUNT} modes decode real off-air signals, most of
                them fenced by CI regression gates; the other {countBy('maturity', 'synthetic')} are proven on
                generated signals and climbing the same ladder. Each is its own crate, and every one
                feeds the same outputs.
              </p>
            </header>
            <div className="modes__grid">
              {MODES.map((m, i) => (
                <article className="mode" key={m.title} data-reveal style={{ '--d': `${(i % 3) * 60}ms` }}>
                  <div className="mode__head">
                    <span className="mode__tag">{m.tag}</span>
                    <span className="mode__status mono" data-s={m.status}>
                      {m.status === 'live' ? '● off-air' : '◐ growing'}
                    </span>
                  </div>
                  <h3>{m.title}</h3>
                  <p>{m.desc}</p>
                  <span className="mode__band">{m.band}</span>
                </article>
              ))}
            </div>
            <div style={{ marginTop: '1.6rem' }} data-reveal>
              <Link className="btn btn--ghost" href="/docs/modes" onClick={track('modes_docs', 'modes')}>
                Full mode reference <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- compare ---------- */}
        <section className="section" id="compare">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Head to head</p>
              <h2 className="section__title">
                Where it <em>wins</em>, and where it doesn’t.
              </h2>
              <p className="section__lede">
                Compare the results on the same recordings, including the test conditions and limits.
                {' '}{countBy('verdict', 'unproven')} of
                its {MODE_COUNT} modes, most of the drone and Bluetooth ones among them, have
                no head-to-head yet, and {countBy('maturity', 'synthetic')} have only seen
                generated signals.
              </p>
            </header>
            <div className="feature-grid">
              {BENCH.map((b, i) => (
                <article className="feature" key={b.name} data-reveal style={{ '--d': `${(i % 3) * 70}ms` }}>
                  <span className="feature__n bench__n mono">{b.n}</span>
                  <h3>{b.name}</h3>
                  <p>{b.desc}</p>
                  <span className="verdict mono" data-v={b.signal}>{b.signal}</span>
                </article>
              ))}
            </div>
            <div style={{ marginTop: '1.6rem' }} data-reveal>
              <Link className="btn btn--ghost" href="/docs/compare" onClick={track('compare_docs', 'compare')}>
                Every mode compared <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- features ---------- */}
        <section className="features section" id="features">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">What you get</p>
              <h2 className="section__title">More than a pile of decoders.</h2>
              <p className="section__lede">
                Because every mode shares the same core, the conveniences apply everywhere at once.
              </p>
            </header>
            <div className="feature-grid">
              {FEATURES.map((feature, i) => (
                <article className="feature" key={feature.name} data-reveal style={{ '--d': `${(i % 3) * 70}ms` }}>
                  <span className="feature__n mono">{feature.n}</span>
                  <h3>{feature.name}</h3>
                  <p>{feature.desc}</p>
                  <span className="feature__signal mono">{feature.signal}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- web dashboard ---------- */}
        <section className="section dash" id="dashboard">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Web dashboard</p>
              <h2 className="section__title">
                A live map in your <em>browser</em>.
              </h2>
              <p className="section__lede">
                Every xng install has a web dashboard built in. Add <code>--http 0.0.0.0:8080</code> to
                any command (or <code>http =</code> to a station file) and open the page on any
                computer or phone on your network. Nothing else to install.
              </p>
            </header>
            {WEBUI_SHOTS[0] && (
              <figure className="dash__shot" data-reveal>
                <img src={WEBUI_SHOTS[0].src} alt={WEBUI_SHOTS[0].alt} width={WEBUI_SHOTS[0].width} height={WEBUI_SHOTS[0].height} loading="lazy" />
                <figcaption className="mono">{WEBUI_SHOTS[0].caption}</figcaption>
              </figure>
            )}
            <div className="dash__grid">
              {DASHBOARD.map(([name, desc], i) => (
                <article className="dash__item" key={name} data-reveal style={{ '--d': `${i * 70}ms` }}>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
            <div className="dash__foot" data-reveal>
              <CodeBlock
                lang="bash"
                title="turn it on"
                code={`xng listen --sdr driver=rtlsdr --mode adsb -r 2400000 -c 1090M --channels 1090 \\
    --http 0.0.0.0:8080
# then open http://<this computer>:8080 in a browser`}
              />
              <Link className="btn btn--primary" href="/docs/web-ui" onClick={track('webui_docs', 'dashboard')}>
                Tour the dashboard <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- quickstart / workflow ---------- */}
        <section className="workflow section" id="workflow">
          <div className="container workflow__grid">
            <div className="workflow__copy" data-reveal>
              <p className="section__ch mono">Quickstart</p>
              <h2 className="section__title">From zero to decoded in <em>minutes</em>.</h2>
              <p className="section__lede">
                Start with one mode. Plug in an
                RTL-SDR, let the scanner find traffic, and watch it stream. You can try the
                whole pipeline on a recorded IQ file with no hardware at all.
              </p>
              <Link className="btn btn--primary" href="/docs/quickstart" onClick={track('quickstart_click', 'workflow')}>
                Open the quickstart <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
              <p className="section__lede">
                Setting up a dedicated receiver? Use{' '}
                <a
                  href="https://flasher.airwavesos.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={track('flasher_click', 'workflow', 'outbound_link')}
                >
                  <u>Airwaves Flasher</u>
                </a>{' '}
                to prepare an Airwaves OS card, then set up xng in the receiver’s web dashboard.
              </p>
            </div>

            <ol className="workflow__steps">
              {STEPS.map(([title, desc, cmd], i) => (
                <li key={title} data-reveal style={{ '--d': `${i * 70}ms` }}>
                  <span className="workflow__num mono">Step {i + 1}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <p>
                    <code>{cmd}</code>
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <TaskPicker />

        {/* ---------- download ---------- */}
        <section className="download section" id="download">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Install</p>
              <h2 className="section__title">
                Get xng for your <em>station</em>.
              </h2>
              <p className="section__lede">
                xng runs on Linux, macOS and Windows, on x86 and ARM. Every release on GitHub
                has prebuilt binaries, packages, the desktop app and a Docker image, so most
                people never touch a compiler. Want to build it anyway? One cargo command.
              </p>
            </header>

            <div className="download__grid">
              {DOWNLOADS.map((item, i) => (
                <Link
                  key={item.platform}
                  className="download-card"
                  href={item.href}
                  data-reveal
                  style={{ '--d': `${i * 80}ms` }}
                  onClick={track('download_platform', item.platform.toLowerCase())}
                >
                  <span className="download-card__platform">{item.platform}</span>
                  <span className="download-card__kind mono">{item.kind}</span>
                  <span className="download-card__detail">{item.detail}</span>
                  <span className="download-card__action mono">Downloads →</span>
                </Link>
              ))}
            </div>

            <div className="hero__cta" data-reveal>
              <Link className="btn btn--primary" href="/download" onClick={track('download_page', 'download')}>
                All downloads <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
              <a className="btn btn--ghost" href={RELEASES_URL} target="_blank" rel="noopener noreferrer" onClick={track('releases_click', 'download', 'outbound_link')}>
                GitHub Releases
              </a>
            </div>

            <div style={{ marginTop: '1.4rem' }} data-reveal>
              <CodeBlock
                lang="bash"
                title="three ways to get it"
                code={`${RELEASE_PENDING ? `# v${XNG_VERSION} is being released: packages are v${RELEASE_VERSION} until it is out\n` : ''}# Debian / Ubuntu / Raspberry Pi
sudo apt install ./xng-${RELEASE_VERSION}-arm64.deb

# Docker (multi-arch)
docker run --rm ghcr.io/airframesio/xng:latest --version

# From source
cargo build --release`}
              />
              <p style={{ marginTop: '1rem', color: 'var(--cream-dim)' }}>
                Full instructions — runtime dependencies, native Airspy backends, building on macOS —
                are in the <Link href="/docs/install" style={{ color: 'var(--amber)' }}>installation guide</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- source / community ---------- */}
        <section className="source section" id="source">
          <div className="container source__grid">
            <div className="source__brand" data-reveal>
              <Image className="logo" src="/airframes-logo.svg" alt="Airframes" width={54} height={54} />
              <h2>Built in the open, by the Airframes community.</h2>
              <p>
                xng is dual-licensed MIT or Apache-2.0. Its decode cores are clean-room from public
                ICAO, ARINC, ITU-R and ETSI specs, or ported from permissively-licensed projects with
                attribution. Every benchmark is fenced by a CI gate, and every crate documents exactly
                where its knowledge came from.
              </p>
            </div>

            <div className="source__links">
              {LINKS.map((link, i) =>
                link.internal ? (
                  <Link key={link.label} href={link.href} className="source-link" data-reveal style={{ '--d': `${i * 80}ms` }} onClick={track('source_link_click', link.label)}>
                    <span>{link.label}</span>
                    <p>{link.desc}</p>
                    <strong className="mono">Open</strong>
                  </Link>
                ) : (
                  <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="source-link" data-reveal style={{ '--d': `${i * 80}ms` }} onClick={track('source_link_click', link.label, 'outbound_link')}>
                    <span>{link.label}</span>
                    <p>{link.desc}</p>
                    <strong className="mono">Open</strong>
                  </a>
                )
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
