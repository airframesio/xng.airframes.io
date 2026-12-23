import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { useReveal } from '../../lib/useFx';
import { MODE_COUNT, XNG_VERSION, countBy } from '../../lib/modes';

export default function DocsIntro() {
  useReveal();
  return (
    <DocsLayout
      slug=""
      title="xng documentation"
      lede="xng is one native SDR decoder for the whole aviation and maritime radio stack — a single Rust binary that decodes ACARS, VDL2, HFDL, satcom, Iridium, AIS, ADS-B and more, and shares supported feeds with Airframes."
    >
      <p>Start with the <Link href="/docs/quickstart">Quickstart</Link>, choose a <Link href="/docs/examples">common task</Link> or
        <Link href="/docs/migrate"> convert an existing decoder command</Link>.</p>

      <h2 id="release">What changed in 0.45, 0.44 and 0.43</h2>
      <ul>
        <li><a href="https://github.com/airframesio/xng/releases/tag/v0.45.0">0.45.0</a> adds prebuilt downloads for Intel Macs and native Windows on ARM,
          so every desktop OS has one on x86 and ARM (see <Link href="/download">Download</Link>). The RX-888 mkII opens natively in every build, and source
          builds can open RTL-SDR, SDRplay, LimeSDR, bladeRF, ADALM-Pluto, USRP and Fobos radios without SoapySDR; none of these backends had been tried on a
          radio when it shipped. <code>--nmea-udp</code> sends AIS to several targets at once.</li>
        <li><a href="https://github.com/airframesio/xng/releases/tag/v0.44.0">0.44.0</a> lets airband voice share a radio’s processing with ACARS, VDL2, Aero and STD-C,
          and keeps sharing at high sample rates. Airspy R2 and Mini take <code>ppm=</code>, the Docker images open an Airspy HF+ natively, and{' '}
          <code>--beast-in</code> shows another receiver’s aircraft on the dashboard. <code>extern</code>, <code>wifi</code> and <code>ble-sniff</code> start
          every output they accept and shut down cleanly.</li>
        <li><a href="https://github.com/airframesio/xng/releases/tag/v0.43.2">0.43.2</a> keeps the original RS41 GPS or UTC time for SondeHub and skips invalid times.
          It improves DFM-17 recognition, drains shared radios on shutdown and waits for a full Aero sync word after a pause.</li>
        <li><a href="https://github.com/airframesio/xng/releases/tag/v0.43.1">0.43.1</a> lets multiple Aero P-channels or multiple STD-C carriers share a receiver.
          Aero pauses unused rates after lock. Iridium broadcast and expiry times use the corrected time base.</li>
        <li><a href="https://github.com/airframesio/xng/releases/tag/v0.43.0">0.43.0</a> adds a separate Iridium metadata feed, improves ACARS and VDL2 recovery,
          and shares channel processing. It adds Airspy gain controls, optional native HackRF support, better loss counters and nonzero exits for failed station sessions.</li>
      </ul>
      <p>Run <code>xng --version</code> to check your install. See <Link href="/docs/install">packages</Link> and
        <Link href="/docs/troubleshooting"> feed diagnostics</Link>.</p>

      <h2>What xng is</h2>
      <p>
        Historically, monitoring the airwaves meant stitching together a dozen single-purpose
        decoders — <code>acarsdec</code>, <code>dumpvdl2</code>, <code>dumphfdl</code>, JAERO,
        <code>gr-iridium</code>, AIS-catcher, <code>dump1090</code> — each running as its own
        process, consuming its own SDR dongle, and emitting its own incompatible output format.
      </p>
      <p>
        With xng, one capture can cover several channels. Start with the console or the built-in dashboard.
        Choose <Link href="/docs/inputs-outputs">an output</Link> that matches your other software and check
        the <Link href="/docs/modes#airframes-feeding">feeding table</Link> before enabling an upload.
        It is dual-licensed MIT or Apache-2.0, where most of the tools it replaces are GPL.
      </p>

      <Callout type="tip">
        <p>
          New here? Jump straight to the <Link href="/docs/quickstart">Quickstart</Link> — you can
          go from a plugged-in RTL-SDR to streaming decoded traffic in about five minutes, or try
          the whole pipeline on a recorded IQ file with no hardware at all.
        </p>
      </Callout>

      <h2>The shape of it</h2>
      <p>One binary, <code>xng</code>, with a handful of subcommands and a clear pipeline:</p>
      <CodeBlock
        lang="text"
        code={`SDR / file / stdin
  → channelizer (one capture, many channels)
  → demod  →  frame  →  application layer
  → normalized message  →  message bus
  → outputs: Airframes · JSON · maps · Prometheus · SBS/Beast · NMEA · MQTT · ZMQ`}
      />
      <p>
        Because the message model is shared, adding a mode does not mean learning a new tool — the
        runtime, outputs, stats, TUI, and feeding all keep working unchanged.
      </p>

      <h2>Where to go next</h2>
      <p>The docs follow the path most people take:</p>
      <div className="deflist">
        <div className="deflist__row">
          <Link href="/docs/install"><code>Installation</code></Link>
          <p>Prebuilt binaries, the Debian package, the Docker image, and building from source.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/quickstart"><code>Quickstart</code></Link>
          <p>Discover your radio, find receivable signals, and watch them decode live.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/atc-quickstart"><code>ATC feeder quick start</code></Link>
          <p>Feed the ATC channels near you to atc.airframes.io with the SDRs you have.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/configuration"><code>Configuration</code></Link>
          <p>The station TOML file: sessions, outputs, and per-mode Airframes feeding.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/modes"><code>Modes &amp; decoders</code></Link>
          <p>Every signal xng speaks, with bands, hardware, and maturity.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/cli"><code>CLI reference</code></Link>
          <p>Every subcommand and the flags that matter.</p>
        </div>
        <div className="deflist__row">
          <Link href="/docs/recipes"><code>Recipes</code></Link>
          <p>Copy-paste setups for common stations and modes.</p>
        </div>
      </div>

      <h2>Project status</h2>
      <p>
        xng is at <strong>v{XNG_VERSION}</strong> with {MODE_COUNT} decoder modes: pre-1.0 but actively
        developed and already feeding production Airframes from live stations. {countBy('maturity', 'offair')}{' '}
        modes (ACARS, VDL2, HFDL, Aero, STD-C, Iridium, AIS, Mode S/ADS-B, radiosondes, drone Remote ID, the rail modes, NAVTEX, FLEX, DME, VOR, ILS and more)
        decode real off-air signals, most of them fenced by CI regression gates. The other{' '}
        {countBy('maturity', 'synthetic')} are spec-anchored with demods proven only on generated signals so
        far. The <Link href="/docs/modes">modes page</Link> says exactly where each one stands, and{' '}
        <Link href="/docs/compare">How xng compares</Link> puts each against the tools you already know,
        wins and shortfalls both.
      </p>
    </DocsLayout>
  );
}
