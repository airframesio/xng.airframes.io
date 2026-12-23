import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';

export default function InputsOutputs() {
  return (
    <DocsLayout
      slug="inputs-outputs"
      title="Inputs & outputs"
      lede="Radios and files go in; Airframes, JSON, live maps, metrics, and a dozen wire formats come out. Because every mode shares one message model, the same output flags work for all of them."
    >
      <h2>Inputs</h2>
      <p>xng presents a single sample-source interface over several backends. You pick one with <code>--sdr "driver=…"</code> (or <code>sdr =</code> in a station file).</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Source</th><th>Driver</th><th>Notes</th></tr></thead>
          <tbody>
            <tr><td>RTL-SDR</td><td><code>driver=rtlsdr</code></td><td>The budget workhorse for VHF (ACARS/VDL2/AIS); with an L-band antenna + LNA, also Aero/STD-C/Iridium/ADS-B.</td></tr>
            <tr><td>Airspy R2 / Mini</td><td><code>driver=airspy</code></td><td>Native libairspy backend (<code>--features airspy</code>). 24 MHz–1.75 GHz. <code>serial=</code> selects a unit, <code>bias=1</code> powers an LNA, <code>ppm=</code> corrects the tuning (0.44.0).</td></tr>
            <tr><td>Airspy HF+ / Discovery</td><td><code>driver=airspyhf</code></td><td>Native libairspyhf (<code>--features airspyhf</code>), also in the Docker images since 0.44.0. The classic HFDL receiver. No <code>ppm=</code>.</td></tr>
            <tr><td>RX-888 mkII</td><td><code>driver=rx888</code></td><td>Native, in every build (0.45.0): the HF input, 0 to 64 MHz, over USB with nothing to install. xng uploads the radio’s firmware and tunes in software, so <code>-r 32M -c 16M</code> covers 0 to 32 MHz. <code>gain.ATT</code>, <code>gain.VGA</code>, <code>bias=1</code>, <code>ppm=</code>. Not yet tried on a radio; the VHF input is not supported.</td></tr>
            <tr><td>SDRplay RSP</td><td><code>driver=sdrplay</code></td><td>Via SoapySDR and SDRplay’s own API. Gain is AGC, or <code>gain.IFGR</code> and <code>gain.RFGR</code> in the device string.</td></tr>
            <tr><td>HackRF One / Pro</td><td><code>driver=hackrf</code></td><td>Via SoapySDR or a source build with <code>--features hackrf</code>. No AGC, so xng sets its three gains per mode and, when it picks the rate itself, uses 8 MS/s or more.</td></tr>
            <tr><td>LimeSDR, USRP, BladeRF…</td><td>SoapySDR module</td><td>Anything with a SoapySDR driver works.</td></tr>
            <tr><td>IQ files</td><td><code>xng decode &lt;file&gt;</code></td><td><code>cf32</code> / <code>cs16</code> / <code>cs8</code> / <code>cu8</code>, guessed from the extension. No hardware needed.</td></tr>
            <tr><td>Receiver audio</td><td><code>xng decode &lt;file&gt;.wav</code></td><td>A mono WAV from a scanner or <code>rtl_fm</code> (or <code>-f audio</code>), for the modes carried on FM audio: POCSAG, FLEX, EOT, APRS.</td></tr>
            <tr><td>Wi-Fi capture or adapter</td><td><code>xng wifi</code></td><td>Drone Remote ID and DJI DroneID from Wi-Fi: <code>--pcap file</code> (or <code>-</code> for a stream), or <code>--iface wlan1</code> for a monitor-mode adapter on Linux. No SDR needed.</td></tr>
            <tr><td>Bluetooth sniffer capture</td><td><code>xng ble-sniff</code> · <code>xng decode --mode rid-bt</code></td><td>pcap, pcapng or btsnoop from an nRF52840, TI or Sniffle sniffer or a phone log, as a file, a pipe or a sniffer command’s output.</td></tr>
            <tr><td>External decoders</td><td><code>xng extern</code></td><td>Wrap <code>dumphfdl</code> / <code>dumpvdl2</code> / <code>acarsdec</code> output onto the xng bus.</td></tr>
          </tbody>
        </table>
      </div>
      <Callout type="note">
        <p>
          Use <code>--gain</code> in dB or leave it out for automatic gain where supported.
          Native Airspy R2 and Mini accept <code>driver=airspy,linearity=12</code>, <code>sensitivity=12</code>
          or individual <code>lna</code>, <code>mixer</code> and <code>vga</code> stages. These override <code>--gain</code>. With a native backend compiled
          in, the driver name auto-routes to it — add <code>backend=soapy</code> to force the SoapySDR
          path instead.
        </p>
      </Callout>

      <p>
        The <Link href="/hardware">hardware page</Link> shows what each radio tunes, how far it
        has been tested, and which one to pick for each signal.
      </p>

      <h3>Hardware &amp; antennas by band</h3>
      <div className="deflist">
        <div className="deflist__row"><code>VHF — ACARS, VDL2, AIS</code><p>Any RTL-SDR and a vertical antenna. The easy place to start.</p></div>
        <div className="deflist__row"><code>HF — HFDL</code><p>An HF-capable SDR (Airspy HF+ / Discovery, SDRplay) and an HF antenna.</p></div>
        <div className="deflist__row"><code>L-band — Aero, STD-C, Iridium</code><p>A patch/L-band antenna with an LNA. Iridium does best on an Airspy R2 sampling wide.</p></div>
        <div className="deflist__row"><code>1090 MHz — ADS-B</code><p>A passive 1090 antenna. <code>--receiver-pos lat,lon</code> unlocks surface positions.</p></div>
        <div className="deflist__row"><code>2.4 / 5.8 GHz — drones</code><p>A radio that samples 10 to 20 MS/s up there (HackRF, LimeSDR, USRP, BladeRF) for DJI DroneID, Remote ID from IQ, link detection, fingerprinting and FPV video. Remote ID alone needs only a Wi-Fi adapter or a Bluetooth sniffer.</p></div>
      </div>

      <h2>Outputs</h2>
      <p>Every flag below can be combined; a single decode can fan out to all of them at once.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Flag</th><th>Destination</th></tr></thead>
          <tbody>
            <tr><td><em>(default)</em></td><td>Human-readable console one-liners</td></tr>
            <tr><td><code>--json</code> / <code>--jsonl &lt;file&gt;</code></td><td>Raw JSON to stdout / one normalized message per line to a file</td></tr>
            <tr><td><code>--udp host:5550</code></td><td>JSON datagrams (repeatable): acarsdec-compatible for ACARS, dumphfdl-compatible for HFDL</td></tr>
            <tr><td><code>--hfdl-output udp://host:5542</code></td><td>HFDL in dumphfdl’s own format, for HFDL Observer, acars_router and acarshub. Takes dumphfdl’s own <code>--output</code> value too (UDP, TCP, file with rotation, JSON or text)</td></tr>
            <tr><td><code>--statsd host:8125</code></td><td>dumphfdl’s per-channel HFDL counters over statsd</td></tr>
            <tr><td><code>--feed-airframes --station-id &lt;id&gt;</code></td><td>Feed to <code>feed.airframes.io</code></td></tr>
            <tr><td><code>--metrics 0.0.0.0:9090</code></td><td>Prometheus metrics</td></tr>
            <tr><td><code>--sbs 0.0.0.0:30003</code></td><td>SBS / BaseStation TCP (Mode S + UAT/HFDL positions, plus ACARS ADS-C and free-text positions from any carrier when the ICAO address is known)</td></tr>
            <tr><td><code>--beast 0.0.0.0:30005</code></td><td>Beast binary TCP (carries the 12 MHz MLAT clock)</td></tr>
            <tr><td><code>--beast-in host:30005</code></td><td>Not an output: shows another receiver’s Beast feed (readsb, dump1090) on the <code>--http</code> dashboard. New in 0.44.0</td></tr>
            <tr><td><code>--nmea-tcp</code> / <code>--nmea-udp</code></td><td>NMEA AIVDM server / push (AIS). Since 0.45.0 <code>--nmea-udp</code> takes several targets (a comma-separated list or the flag repeated) and sends every sentence to each.</td></tr>
            <tr><td><code>--mqtt mqtt://…</code></td><td>JSON to <code>&lt;prefix&gt;/&lt;mode&gt;</code> on an MQTT broker</td></tr>
            <tr><td><code>--gsmtap [addr]</code></td><td>Iridium GSM frames to Wireshark via GSMTAP</td></tr>
            <tr><td><code>--http 0.0.0.0:8080</code></td><td>Live web dashboard + data API + geo export (plus the <code>/airband</code> listening page and the <code>/video</code> live analog video page)</td></tr>
            <tr><td><code>--record-dir</code> · <code>--icecast</code> · <code>--audio-udp</code></td><td>Airband audio: recordings (WAV/Opus), Icecast streams, PCM over UDP</td></tr>
            <tr><td><code>--atc-feed</code></td><td>Airband audio to the Airframes ATC network (after <code>xng atc login</code>)</td></tr>
          </tbody>
        </table>
      </div>

      <Callout type="tip">
        <p>
          The <code>--beast</code> and <code>--sbs</code> streams are exactly what community ADS-B
          networks consume, so xng can feed them alongside Airframes. Point a Beast feeder at{' '}
          <a href="https://airplanes.live" target="_blank" rel="noopener noreferrer">Airplanes.Live</a>{' '}
          or <a href="https://plane.watch" target="_blank" rel="noopener noreferrer">Plane.Watch</a>,
          and run <code>--http</code> for your own tar1090 map at the same time.
        </p>
      </Callout>

      <p>For full dumpvdl2 JSON use <Link href="/docs/migrate#vdl2">VDL2 station targets</Link>.
        For HFDL use <Link href="/docs/hfdl-observer">Observer’s JSON listener</Link>.</p>
      <h2>The web dashboard</h2>
      <p>
        <code>--http</code> serves a dark, live map and a tabbed entity table — aircraft (Mode S / UAT
        / HFDL / ACARS merged by ICAO), ships (AIS), drones with their operators, Bluetooth devices,
        beacons, trains, pagers, and satellites — plus a streaming message panel with per-mode filter chips, position trails, and Iridium beam overlays.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode adsb -r 2400000 -c 1090M --channels 1090 \\
    --receiver-pos 47.62,-122.35 --http 0.0.0.0:8080
# then open http://localhost:8080`} />
      <p>
        New in 0.44.0: <code>--beast-in HOST:PORT</code> (or <code>beast-in</code> under <code>[outputs]</code> in a
        station file) adds another receiver’s Beast feed, such as readsb or dump1090 on a Pi, to the map and
        aircraft list behind a “Remote (Beast)” layer toggle. It is for viewing only: remote aircraft never
        reach an output, a feed, an export, the message log or an alert. <code>decode</code>, <code>listen</code>,{' '}
        <code>extern</code>, <code>wifi</code> and <code>ble-sniff</code> take it.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode acars -r 2400000 -c 131.5M --channels 131.55M \\
    --http 0.0.0.0:8080 --beast-in pi.local:30005`} />
      <p>It also exposes drop-in data APIs and exports:</p>
      <div className="deflist">
        <div className="deflist__row"><code>/data/aircraft.json</code><p>tar1090 / graphs1090 / VRS compatible — point those tools straight at it.</p></div>
        <div className="deflist__row"><code>/data/export.geojson · .gpx · .kml</code><p>RFC 7946 GeoJSON, GPX 1.1, and OGC KML 2.2 exports.</p></div>
        <div className="deflist__row"><code>/airband</code><p>Airband channels, scanner controls, recent transmissions, and listening in the browser. See <Link href="/docs/airband">Airband voice &amp; ATC</Link>.</p></div>
        <div className="deflist__row"><code>/video</code><p>The live picture from an analog FPV video carrier (<code>--mode analog-video</code>), with an MJPEG stream at <code>/video/stream</code>. FPV detections in the Drones tab link to it.</p></div>
        <div className="deflist__row"><code>/api/state</code><p>Cross-mode distress surface — ADS-B 7500/7600/7700, AIS SART/MOB/EPIRB, STD-C/DSC distress, SARSAT 406.</p></div>
      </div>

      <h2>Airframes feeding: one connection, every feed</h2>
      <p>
        <code>--feed-airframes</code> opens one QUIC connection to the Airframes feed gateway and
        sends every feed as its own stream, each in the format its Airframes ingest reads. When UDP is
        blocked it falls back to TLS over TCP, and while the gateway is unreachable only modes with a direct port can fall back. Gateway-only traffic is not queued. <code>--airframes-transport</code> picks the path
        (<code>quic</code>, <code>quic-only</code>, <code>tls</code> or <code>ports</code>).
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode acars -r 2400000 -c 131.5M --channels 131.55M --feed-airframes --station-id XX-KSEA-ACARS1`} />
      <p>
        The earlier asf-2.0 protobuf feed (<code>--asf2-grpc</code>, <code>--asf2-quic</code>,
        <code>xng ingest</code>) has been removed. Remove those options from older setups.
        To collect several stations on your own machine, point their <code>--mqtt</code>,
        <code>--zmq</code> or <code>--udp</code> output at it.
      </p>
    </DocsLayout>
  );
}
