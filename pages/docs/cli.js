import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';

export default function Cli() {
  return (
    <DocsLayout
      slug="cli"
      title="CLI reference"
      lede="Run xng --help for the full command list. listen and tui are where you live day to day; scan and survey do the legwork of finding signals; station runs a whole site."
    >
      <h2>Subcommands</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Command</th><th>Purpose</th></tr></thead>
          <tbody>
            <tr><td><code>listen</code></td><td>Decode live from an SDR (multi-channel; mode via <code>--mode</code>).</td></tr>
            <tr><td><code>decode</code></td><td>Decode from a recorded IQ file, a WAV of receiver audio, or (for <code>--mode rid-bt</code>) a Bluetooth capture.</td></tr>
            <tr><td><code>wifi</code></td><td>Drone Remote ID and DJI DroneID from Wi-Fi: a pcap (<code>--pcap</code>) or a monitor-mode adapter (<code>--iface</code>, Linux).</td></tr>
            <tr><td><code>ble-sniff</code></td><td>Bluetooth 4 and 5 advertising, including long-range Remote ID, from a sniffer’s capture or its live output.</td></tr>
            <tr><td><code>tui</code></td><td>Interactive terminal UI — live, or replay a file with <code>--file</code>.</td></tr>
            <tr><td><code>scan</code></td><td>Auto-scan known frequency plans and propose a ready-to-run config.</td></tr>
            <tr><td><code>survey</code></td><td>Soak-test one mode across all channels; report per-channel stats and advice.</td></tr>
            <tr><td><code>station</code></td><td>Run a whole station from a TOML config (many modes/SDRs in one process).</td></tr>
            <tr><td><code>status</code></td><td>Show a running station’s sessions and live decode status.</td></tr>
            <tr><td><code>atc</code></td><td>The Airframes ATC network: sign in (<code>login</code>, <code>logout</code>, <code>status</code>), see the channels near you (<code>nearby</code>) and their catalog entries (<code>match</code>), and plan a feed for your SDRs (<code>setup</code>).</td></tr>
            <tr><td><code>airframes ingests</code></td><td>Ask the Airframes feed gateway which modes it takes, and show how each of your modes would be fed (gateway or per-port).</td></tr>
            <tr><td><code>devices</code></td><td>List available SDR devices (native Airspy + SoapySDR).</td></tr>
            <tr><td><code>iq-info</code></td><td>Inspect a recorded IQ file: duration, power, spectral peaks.</td></tr>
            <tr><td><code>extern</code></td><td>Read dumphfdl, dumpvdl2 or acarsdec JSON lines, or Open Drone ID hex lines with <code>--format odid</code>. See <Link href="/docs/migrate#keep">examples</Link>.</td></tr>
            <tr><td><code>selftest</code></td><td>Built-in end-to-end pipeline sanity check.</td></tr>
          </tbody>
        </table>
      </div>

      <h2>Global flags</h2>
      <div className="deflist">
        <div className="deflist__row"><code>-v / -vv / -vvv</code><p>Increasing verbosity.</p></div>
        <div className="deflist__row"><code>--decode-threads &lt;n&gt;</code><p>Worker threads for decoding. Defaults to all cores. Matters most for Iridium, where bursts are demodulated on these workers.</p></div>
      </div>

      <h2>Tuning flags</h2>
      <div className="deflist">
        <div className="deflist__row"><code>-m, --mode</code><p>Which decoder to run. See <Link href="/docs/modes">Modes</Link>.</p></div>
        <div className="deflist__row"><code>-r, --sample-rate</code><p>Capture rate in Hz. Must be an integer multiple of the mode’s channel rate.</p></div>
        <div className="deflist__row"><code>-c, --center-freq</code><p>Center frequency. Accepts <code>M</code> / <code>k</code> suffixes (e.g. <code>131.500M</code>).</p></div>
        <div className="deflist__row"><code>--channels</code><p>Comma-separated channel list, suffix-aware (e.g. <code>131.550,131.725</code>).</p></div>
        <div className="deflist__row"><code>--receiver-pos lat,lon</code><p>Required for ADS-B surface positions and AIS/APRS own-ship correlation.</p></div>
        <div className="deflist__row"><code>--demod-effort max|live</code><p><code>live</code> keeps every mode real-time on Pi-class hardware; <code>max</code> squeezes out the last few frames.</p></div>
        <div className="deflist__row"><code>--sdr "driver=…"</code> · <code>-g, --gain</code><p>Device string and front-end gain in dB (AGC if omitted). For SoapySDR radios the device string also takes <code>bias=1</code> (bias tee), <code>bandwidth=8M</code> (analog filter), <code>antenna=</code>, <code>ppm=</code>, <code>offset=</code>, <code>gain.NAME=</code> for one gain stage (HackRF <code>gain.LNA</code>, SDRplay <code>gain.IFGR</code>) and <code>set.KEY=</code> for a device setting. Since 0.44.0 the native Airspy R2 and Mini backend takes <code>ppm=</code> too (a carrier that reads N ppm high needs <code>ppm=-N</code>); the Airspy HF+ has none.</p></div>
      </div>

      <h2>Output &amp; filtering flags</h2>
      <p>All the destination flags from <Link href="/docs/inputs-outputs">Inputs &amp; outputs</Link>, plus:</p>
      <div className="deflist">
        <div className="deflist__row"><code>--filter-labels H1,Q0</code> · <code>--exclude-labels SQ</code><p>Keep or drop ACARS messages by label.</p></div>
        <div className="deflist__row"><code>--gs-file stations.json</code><p>VDL2 ground-station name lookup (hex AVLC address → name).</p></div>
        <div className="deflist__row"><code>--aircraft-db &lt;csv&gt;</code><p>tar1090 / Mictronics database for registration and type tagging. Also maps an ACARS registration back to its ICAO address, so ACARS positions can go out on SBS.</p></div>
        <div className="deflist__row"><code>--beast-in host:port</code><p>With <code>--http</code>: show another receiver’s Beast feed (readsb, dump1090) on the dashboard map and aircraft list. Display only; those aircraft never reach an output, feed, export or alert. Taken by <code>decode</code>, <code>listen</code>, <code>extern</code>, <code>wifi</code> and <code>ble-sniff</code>. New in 0.44.0.</p></div>
        <div className="deflist__row"><code>--airframes-transport quic</code><p>Send every Airframes feed the gateway takes over one connection to the feed gateway (<code>feed.airframes.io:5580</code>); the rest keep their per-port ingest. See <Link href="/docs/configuration">Configuration</Link>.</p></div>
        <div className="deflist__row"><code>--iridium-satmap</code><p>SGP4 satellite labeling for Iridium (fetches Iridium-NEXT TLEs from Celestrak, or give a TLE file). Also turns on receiver location from ring-alert Doppler; set <code>XNG_IRIDIUM_LOCATE=off</code> to skip it.</p></div>
      </div>

      <h2>HFDL flags</h2>
      <div className="deflist">
        <div className="deflist__row"><code>--hfdl-output &lt;target&gt;</code><p>Send every HFDL message as dumphfdl does, so software built around dumphfdl can take xng. The target is dumphfdl’s own <code>--output</code> value (<code>decoded:json:udp:address=127.0.0.1,port=5542</code>, also <code>tcp</code>, <code>file:path=…</code> with <code>rotate=daily</code>, and <code>decoded:text:…</code>) or a short form such as <code>udp://127.0.0.1:5542</code>. Repeatable.</p></div>
        <div className="deflist__row"><code>--hfdl-mpdus</code> · <code>--hfdl-corrupted-pdus</code> · <code>--hfdl-raw-frames</code><p>Extra records in that output, as dumphfdl’s <code>--output-mpdus</code>, <code>--output-corrupted-pdus</code> and <code>--raw-frames</code>. <code>--hfdl-utc</code> and <code>--hfdl-milliseconds</code> set the text timestamps.</p></div>
        <div className="deflist__row"><code>--hfdl-system-table &lt;file&gt;</code> · <code>--hfdl-system-table-save &lt;file&gt;</code><p>Load and save the ground station table in dumphfdl’s file format. A newer table heard over the air replaces it and is saved.</p></div>
        <div className="deflist__row"><code>--statsd host:8125</code> · <code>--statsd-prefix</code><p>dumphfdl’s per-channel counters over statsd, under <code>xng.hfdl.&lt;station&gt;</code> unless you change the prefix.</p></div>
      </div>

      <h2>Drone flags</h2>
      <div className="deflist">
        <div className="deflist__row"><code>--airframes-drones</code><p>With <code>--feed-airframes</code>: also feed drone detections (Remote ID, DJI DroneID, drone links, RF fingerprints, FPV video) to Airframes. Off by default, because a report says where someone nearby is flying and Remote ID says where the pilot stands. They go through the feed gateway once it lists those modes. New in 0.37.0.</p></div>
        <div className="deflist__row"><code>--fpv-scan 5g8</code><p>With <code>--mode fpv</code>: retune the radio across a band group (<code>5g8</code>, <code>5g3</code>, <code>1g2</code>, <code>all</code>) to find analog video transmitters on any channel.</p></div>
        <div className="deflist__row"><code>--ble5-coded-only</code><p>With <code>--mode ble5</code>: only the long-range Coded PHY, which is what Remote ID uses.</p></div>
        <div className="deflist__row"><code>XNG_DRONERF_PROFILES=file.json</code><p>Environment variable for <code>--mode drone-rf</code>: add your own device profiles to the 45 built in.</p></div>
      </div>

      <h2>LoRa mesh flags</h2>
      <div className="deflist">
        <div className="deflist__row"><code>--lora-preset LongFast</code><p>Meshtastic preset (<code>LongFast</code>, <code>MediumFast</code>, <code>ShortTurbo</code>, …) or <code>meshcore-us</code>, <code>meshcore-eu</code>, <code>meshcore-anz</code>.</p></div>
        <div className="deflist__row"><code>--lora-sf 7,8</code> · <code>--lora-bw 62.5</code><p>Spreading factor(s) to listen for and bandwidth in kHz, to override the preset. Each spreading factor adds a demodulator.</p></div>
        <div className="deflist__row"><code>--meshtastic-key NAME=BASE64</code><p>Decrypt another Meshtastic channel (repeatable). Only the public default key is built in.</p></div>
        <div className="deflist__row"><code>--meshcore-channel &apos;#name&apos;</code> · <code>NAME=BASE64</code><p>Decrypt another MeshCore group channel (repeatable). The Public channel is built in.</p></div>
      </div>

      <h2>Airband flags</h2>
      <p>
        <code>--mode airband</code> adds squelch, scanner, recording, streaming and ATC-feed flags
        (<code>--squelch</code>, <code>--labels</code>, <code>--scan</code>, <code>--record-dir</code>,{' '}
        <code>--icecast</code>, <code>--atc-feed</code>, …), listed under &quot;Airband&quot; in{' '}
        <code>xng listen --help</code> and explained in <Link href="/docs/airband">Airband voice &amp; ATC</Link>.
      </p>

      <h2>What it looks like running</h2>
      <p><code>xng status</code> against a running station:</p>
      <CodeBlock
        lang="text"
        code={`  KE-KSEA-1   up 3h12m   41 aircraft · 7 vessels
  ┌────────┬────────┬─────────┬─────────────────────┬───────────────────────────────────┐
  │ SDR    │ Serial │ Mode    │ Tuning              │ Status                            │
  ├────────┼────────┼─────────┼─────────────────────┼───────────────────────────────────┤
  │ rtlsdr │ 001    │ ACARS   │ 11 ch @ 130.940 MHz │ decoding · 4218 msgs · last now   │
  │ airspy │ —      │ IRIDIUM │ 1 ch @ 1624.000 MHz │ decoding · 240 msgs · last 4s ago │
  └────────┴────────┴─────────┴─────────────────────┴───────────────────────────────────┘`}
      />

      <Callout type="tip">
        <p>
          Every subcommand supports <code>--help</code>. <code>survey</code> has its own set
          (<code>--tune-gain</code>, <code>--scan</code>, <code>--duration</code>, <code>--interim</code>,
          <code>--show-messages</code>, <code>--out</code>) for dialing in a new site.
        </p>
      </Callout>
    </DocsLayout>
  );
}
