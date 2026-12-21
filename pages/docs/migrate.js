import { useState } from 'react';
import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { convert, samples } from '../../lib/convert.mjs';

const guide = 'https://docs.airframes.io/docs/feeding/';
const paths = [
  ['acarsdec', 'acars', 'acars', 'Use --udp for acarsdec JSON. PlanePlotter and native text need their own adapter.'],
  ['dumpvdl2 / vdlm2dec', 'vdl2', 'vdl2', 'Use the VDL2 station targets for dumpvdl2 JSON. A vdlm2dec-only listener needs reconfiguration.'],
  ['dumphfdl / HFDL Observer', 'hfdl', 'hfdl', 'Use --hfdl-output for each JSON or text listener. Preserve the IQ format and tuner owner.'],
  ['AIS-catcher / rtl_ais', 'ais', 'ais', 'For OpenCPN keep NMEA. Use --nmea-udp to push or --nmea-tcp to serve. Reconnect the chart plotter.'],
  ['readsb / dump1090 / dump1090-fa', 'adsb', 'adsb', 'Keep the partner client. Verify Beast, SBS and MLAT separately. Recheck tar1090 paths.'],
  ['dump978 / dump978-fa', 'uat', 'adsb', 'Use a 978 MHz receiver. Keep a dedicated UAT relay if it needs the original raw stream.'],
  ['JAERO', 'aero / aero-c', 'inmarsat-aero', 'Choose the downlink band. Retune the SDR to the carrier and check channel lock before moving the feed.'],
  ['Scytale-C / stdcdec', 'std-c', 'inmarsat-std-c', 'Check your ocean region and NCS frequency. Airframes uses the gateway.'],
  ['gr-iridium / iridium-toolkit / iridium-sniffer', 'iridium', 'iridium', 'Start with IQ. Compare ACARS and channel metadata separately. Keep scripts that require the original raw burst stream.'],
  ['radiosonde_auto_rx / rs41mod', 'sonde', 'radiosondes', 'Match the scan range and lockouts. Move SondeHub uploads once. Test ChaseMapper separately.'],
  ['RTLSDR-Airband', 'airband', 'atc', 'Recreate channels and squelch. Verify local audio, then sign in and match ATC channels.'],
];

function Converter() {
  const [input, setInput] = useState(samples.dumpvdl2);
  const [restore, setRestore] = useState(false);
  function edit(value) {
    setInput(value);
    setRestore(false);
  }
  let result, error;
  if (input.trim()) {
    try { result = convert(input, restore); } catch (err) { error = err.message; }
  }
  return (
    <div className="converter">
      <div className="converter__choices" role="group" aria-label="Load a sample command">
        {Object.entries(samples).map(([name, command]) => (
          <button key={name} type="button" aria-pressed={input === command} onClick={() => edit(command)}>{name}</button>
        ))}
      </div>
      <label htmlFor="legacy-command"><strong>Current decoder command</strong></label>
      <textarea id="legacy-command" rows={5} spellCheck={false} autoComplete="off" autoCapitalize="off"
        value={input} onChange={e => edit(e.target.value)} aria-describedby="command-help" />
      <div className="converter__bar">
        <span id="command-help">Use one command without passwords, keys or shell pipes. Conversion runs in this tab.</span>
        <button type="button" onClick={() => edit('')}>Clear</button>
      </div>
      <div role="status">{error || (result ? (restore ? 'Review the destinations before running.' : 'Local test only. No feed or network outputs.') : 'Paste a command or choose a sample.')}</div>
      {result && <>
        {result.hasTargets && <label className="converter__toggle">
          <input type="checkbox" checked={restore} onChange={e => setRestore(e.target.checked)} />
          Include recognized destinations in the result
        </label>}
        {result.notes.length > 0 && <ul>{result.notes.map(note => <li key={note}>{note}</li>)}</ul>}
        <CodeBlock key={result.code} lang={result.lang} title={result.lang === 'toml' ? 'station.toml' : 'xng'} code={result.code} />
      </>}
    </div>
  );
}

export default function Migrate() {
  return (
    <DocsLayout slug="migrate" title="Switch decoders" lede="Keep the radio, station identity and apps you already use. Try one channel locally before moving a live feed.">
      <p>Already running a Linux service or container? The <a href={guide + 'installer/'}>Airframes installer</a> can detect
        acarsdec, dumpvdl2, vdlm2dec, dumphfdl and AIS-catcher and offers a switch with rollback.
        Save custom outputs separately. For a command you run yourself, use the converter.</p>

      <h2 id="converter">Convert a command</h2>
      <p>Choose a sample to replace the text, or paste your command. This tool handles common RTL-SDR commands and
        HFDL over SoapySDR or piped IQ. With one RTL-SDR, use index 0. With more than one, supply the serial. It only prepares text. Check the warnings for settings to move by hand.</p>
      <Converter />

      <h2 id="switch">Make the switch</h2>
      <ol>
        <li>Save the old command, service or Compose file, station ID and UUID. Note which app owns each SDR and which app forwards to Airframes.</li>
        <li>Run <code>xng devices</code>. Match the serial. Stop the old radio reader for the test, or use a spare receiver. Leave downstream listeners running.</li>
        <li>Run the local command. Look for a recent message on the expected channel. If the radio is quiet, try a known recording or <Link href="/docs/quickstart">scan the band</Link>.</li>
        <li>Stop the test with Ctrl-C. Include the destinations, check each host and port, and restore your <a href="https://docs.airframes.io/docs/xng/feeding/#station-uuids">station UUID</a> if you already have one. Start the new command or station file.</li>
        <li>Check a new timestamp in each app and on <a href={guide + 'your-station/'}>your station</a>. Keep just one Airframes sender. If the router already feeds it, remove the direct feed.</li>
      </ol>
      <Callout type="tip"><p>To go back, stop xng and restart the original reader. If the installer made the switch,
        use its <a href={guide + 'installer/'}>restore-decoders</a> command instead.</p></Callout>

      <h2 id="keep">Keep the old decoder running</h2>
      <p>Already have a log with one decoder JSON object per line? Try a saved copy without touching the SDR.
        Replace the filename and choose <code>dumpvdl2</code>, <code>dumphfdl</code> or <code>acarsdec</code> to match the source.</p>
      <CodeBlock code="xng extern --format dumpvdl2 --jsonl converted.jsonl < vdl2.jsonl" />
      <p>Check the new lines in <code>converted.jsonl</code>. This normalizes messages. Keep the original stream for consumers
        that need every link-layer field, especially HFDL Observer. Never send a replay to the live network.</p>

      <h2 id="vdl2">Keep ACARS Hub or acars_router</h2>
      <p>For ACARS, add <code>--udp 127.0.0.1:15550</code> if that is your router’s ACARS JSON input.
        For VDL2, generic <code>--udp</code> omits the full dumpvdl2 envelope. Use a dedicated VDL2 route.
        This complete file routes VDL2 packets to a local dumpvdl2 JSON listener. Substitute your station ID and listener port.</p>
      <CodeBlock lang="toml" title="station.toml" code={`station-id = "MY-VDL2"

[outputs.airframes]
enabled = true
transport = "ports"

[outputs.airframes.vdl2]
targets = ["udp://127.0.0.1:15555"]

[[session]]
sdr = "driver=rtlsdr"
mode = "vdl2"
sample-rate = 2400000
center = "136.8M"
channels = ["136.650M", "136.975M"]`} />
      <p>Signed-in stations can still synchronize their names with Airframes. This Linux or macOS command
        turns off that synchronization for one test.</p>
      <CodeBlock code="XNG_STATION_SYNC=off xng station station.toml" />
      <p>Check for <code>vdl2.station</code> at the receiver. In Docker, use the receiver’s reachable service name on the
        shared network. Loopback points back into the current container. If the router does not forward to Airframes,
        add <code>"udp://feed.airframes.io:5552"</code> to the same list. Port 5555 on Airframes expects vdlm2dec.</p>

      <h2 id="observer">Keep HFDL Observer</h2>
      <p>Leave Observer’s listener running and match its UDP address and port with <code>--hfdl-output</code>.
        Use the <Link href="/docs/hfdl-observer">Observer walkthrough</Link> for a complete example, retuning limitations, packet logs and statsd.</p>
      <h2 id="clients">Find your decoder</h2>
      <p>These are manual migration paths. Follow the mode link for hardware, tuning and feed details.
        For other signals, including Dire Wolf, multimon-ng, WSJT-X and LoRa tools, see the <Link href="/docs/compare">mode comparison</Link>.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Current software</th><th>xng mode</th><th>What to keep or verify</th></tr></thead>
          <tbody>{paths.map(([name, mode, path, detail]) => (
            <tr key={name}><td>{name}</td><td><a href={guide + path + '/'}>{mode}</a></td><td>{detail}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </DocsLayout>
  );
}
