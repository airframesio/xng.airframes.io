import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';

const OPTIONS = [
  ['--iq-file - --sample-format CS16', 'xng decode - --format cs16 --mode hfdl', 'IQ on stdin, as Observer pipes it from its receivers.'],
  ['--soapysdr driver=sdrplay', 'xng listen --sdr driver=sdrplay --mode hfdl', 'A SoapySDR device opened by the decoder itself.'],
  ['--sample-rate 384000', '--sample-rate 384000', 'The same.'],
  ['--centerfreq 8885', '--center-freq 8885k', 'dumphfdl takes kHz. xng wants a unit (k or M), and the option is required.'],
  ['8834 8912 8927', '--channels 8834k,8912k,8927k', 'dumphfdl lists channels at the end in kHz. xng takes one comma-separated list.'],
  ['--station-id XX-ABCD-HFDL', '--station-id XX-ABCD-HFDL', 'The same.'],
  ['--output decoded:json:udp:address=…,port=…', '--hfdl-output decoded:json:udp:address=…,port=…', 'The same value. This is the output Observer listens to.'],
  ['--output decoded:json:tcp:address=feed.airframes.io,port=5556', '--feed-airframes', "xng's own Airframes feed. It needs --station-id."],
  ['--output decoded:json:tcp:address=…,port=…', '--hfdl-output decoded:json:tcp:address=…,port=…', 'Other consumers such as acarshub. Repeat the option for each one.'],
  ['--output decoded:json:file:path=…,rotate=daily', '--hfdl-output decoded:json:file:path=…,rotate=daily', "Observer's packet log. Files are named the same way."],
  ['--output decoded:text:…', '--hfdl-output decoded:text:…', "dumphfdl's text layout."],
  ['--system-table FILE', '--hfdl-system-table FILE', "Reads dumphfdl's system table file as it is."],
  ['--system-table-save FILE', '--hfdl-system-table-save FILE', 'Writes a newer table heard on the air, in the same format.'],
  ['--statsd HOST:PORT', '--statsd HOST:PORT', 'The same per-channel counters. See statsd below for the name prefix.'],
  ['--noise-floor-stats-interval 30', 'not needed', 'xng reports the noise floor every 30 seconds.'],
  ['--output-mpdus', '--hfdl-mpdus', 'A record for each MPDU ahead of its LPDUs.'],
  ['--output-corrupted-pdus', '--hfdl-corrupted-pdus', 'A record for each PDU that fails its checksum.'],
  ['--raw-frames', '--hfdl-raw-frames', 'Hex dumps in text output.'],
  ['--utc, --milliseconds', '--hfdl-utc, --hfdl-milliseconds', 'Timestamps in text output.'],
  ['--gain 40', '--gain 40', 'The same.'],
  ['--antenna "Antenna B"', 'antenna=Antenna B in --sdr', 'SoapySDR settings are keys inside the --sdr value.'],
  ['--freq-correction 0.5', 'ppm=0.5 in --sdr', ''],
  ['--freq-offset 125000', 'offset=125M in --sdr', 'dumphfdl takes kHz.'],
  ['--gain-elements IFGR=40,RFGR=2', 'gain.IFGR=40,gain.RFGR=2 in --sdr', ''],
  ['--device-settings rfnotch_ctrl=true', 'set.rfnotch_ctrl=true in --sdr', ''],
  ['--read-buffer-size 9600', 'not needed', ''],
  ['--freq-as-squawk', 'none', 'xng has no HFDL-only BaseStation output. --sbs serves BaseStation for every mode.'],
];

const WRAP = { whiteSpace: 'normal', overflowWrap: 'anywhere' };

export default function HfdlObserver() {
  return (
    <DocsLayout
      slug="hfdl-observer"
      title="xng for HFDL Observer users"
      lede="HFDL Observer runs dumphfdl for each receiver and listens to its JSON over UDP. xng can take dumphfdl's place: it sends the same JSON to the same listener, and every dumphfdl option Observer uses has an xng equivalent."
    >
      <Callout type="note">
        <p>
          You need xng v0.39.0 or later. Earlier versions lack some of the options on this page.
          See <Link href="/docs/install">Installation</Link>.
        </p>
      </Callout>

      <h2>What works today</h2>
      <ul>
        <li>
          <code>--hfdl-output</code> sends each HFDL message as dumphfdl&apos;s{' '}
          <code>decoded:json</code> object, one per datagram, ending in a newline. Observer&apos;s
          listener and packet code read it as they read dumphfdl&apos;s.
        </li>
        <li>
          xng reads IQ from stdin, keeps stdout for messages, and writes a plain log to stderr when
          stderr is not a terminal.
        </li>
        <li>
          It stops on SIGINT or SIGTERM with exit code 0, also while the stdin pipe is open and
          quiet. A bad command line exits with 2 and a failure such as a device that will not open
          exits with 1.
        </li>
      </ul>
      <Callout type="warn">
        <p>
          xng uses its own option names, not dumphfdl&apos;s. Pointing Observer&apos;s{' '}
          <code>decoder_path</code> at the xng binary does not work, because Observer builds a
          dumphfdl command line. Until Observer builds an xng command line itself, run xng
          alongside it and send its output to Observer&apos;s listener, or use the table below to
          translate the command.
        </p>
      </Callout>

      <h2>The same command, both ways</h2>
      <p>What Observer runs for a receiver that pipes IQ to the decoder:</p>
      <CodeBlock
        lang="bash"
        code={`dumphfdl --iq-file - --sample-rate 24000 --sample-format CS16 --read-buffer-size 9600 \\
  --centerfreq 11385.5 \\
  --system-table systable.conf --system-table-save systable-new.conf \\
  --station-id XX-ABCD-HFDL \\
  --output decoded:json:udp:address=127.0.0.1,port=5542 \\
  --output decoded:json:tcp:address=feed.airframes.io,port=5556 \\
  --output decoded:json:file:path=/var/log/hfdl/rx1.log,rotate=daily \\
  11384 11387`}
      />
      <p>The xng command that does the same:</p>
      <CodeBlock
        lang="bash"
        code={`xng decode - --mode hfdl --sample-rate 24000 --format cs16 \\
  --center-freq 11385.5k --channels 11384k,11387k \\
  --hfdl-system-table systable.conf --hfdl-system-table-save systable-new.conf \\
  --station-id XX-ABCD-HFDL \\
  --hfdl-output decoded:json:udp:address=127.0.0.1,port=5542 \\
  --feed-airframes \\
  --hfdl-output decoded:json:file:path=/var/log/hfdl/rx1.log,rotate=daily`}
      />
      <p>And with a SoapySDR device opened by the decoder:</p>
      <CodeBlock
        lang="bash"
        code={`# dumphfdl
dumphfdl --soapysdr driver=sdrplay --sample-rate 384000 --centerfreq 8885 \\
  --gain-elements IFGR=40,RFGR=2 --antenna "Antenna B" --device-settings rfnotch_ctrl=true \\
  --output decoded:json:udp:address=127.0.0.1,port=5542 \\
  8834 8912 8927

# xng
xng listen --mode hfdl --sample-rate 384000 --center-freq 8885k \\
  --sdr "driver=sdrplay,gain.IFGR=40,gain.RFGR=2,antenna=Antenna B,set.rfnotch_ctrl=true" \\
  --channels 8834k,8912k,8927k \\
  --hfdl-output decoded:json:udp:address=127.0.0.1,port=5542`}
      />

      <h2>Option by option</h2>
      <div className="table-wrap">
        <table style={{ tableLayout: 'fixed', width: '100%' }}>
          <thead>
            <tr><th>dumphfdl</th><th>xng</th></tr>
          </thead>
          <tbody>
            {OPTIONS.map(([d, x, n]) => (
              <tr key={d}>
                <td style={WRAP}><code style={WRAP}>{d}</code></td>
                <td style={WRAP}>
                  <code style={WRAP}>{x}</code>
                  {n ? <div style={{ marginTop: 4, opacity: 0.8 }}>{n}</div> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Frequencies are the usual trap: dumphfdl reads bare numbers as kHz, and xng reads them as
        MHz unless you add <code>k</code> or <code>M</code>.
      </p>

      <h2>What is different in the JSON</h2>
      <ul>
        <li><code>app.name</code> is <code>xng</code> and <code>app.ver</code> is xng&apos;s version.</li>
        <li>
          <code>sig_level</code>, <code>noise_level</code> and <code>freq_skew</code> are xng&apos;s
          own measurements, so the numbers differ a little from dumphfdl&apos;s on the same signal.
        </li>
        <li>
          Positions can differ by up to about 0.0003 degrees, because the two decoders scale the
          coordinate slightly differently.
        </li>
        <li>Keys are in alphabetical order, not dumphfdl&apos;s order.</li>
        <li>
          <code>ac_info</code> holds only <code>icao</code>. xng has no <code>--bs-db</code>{' '}
          aircraft database to add registration and type.
        </li>
        <li>
          xng and dumphfdl do not always decode the same weak bursts. On the two recordings they
          were compared on, xng decoded 38 messages to dumphfdl&apos;s 37, and 19 to 15.
        </li>
      </ul>

      <h2>statsd</h2>
      <p>
        <code>--statsd HOST:PORT</code> sends the counters dumphfdl sends for each channel, and the{' '}
        <code>noise_floor</code> gauge every 30 seconds. The names start with{' '}
        <code>xng.hfdl.&lt;station&gt;</code>. To keep a dashboard built for dumphfdl working, set the
        prefix to the one dumphfdl uses:
      </p>
      <CodeBlock lang="bash" code={`--statsd 127.0.0.1:8125 --statsd-prefix dumphfdl.XX-ABCD-HFDL`} />

      <h2>In a station file</h2>
      <p>
        The same options go under <code>[outputs]</code> in a{' '}
        <Link href="/docs/configuration">station file</Link>:
      </p>
      <CodeBlock
        lang="toml"
        code={`[outputs]
hfdl-output = ["decoded:json:udp:address=127.0.0.1,port=5542"]
hfdl-system-table = "systable.conf"
hfdl-system-table-save = "systable-new.conf"
statsd = "127.0.0.1:8125"
statsd-prefix = "dumphfdl.XX-ABCD-HFDL"`}
      />

      <h2>Not yet checked</h2>
      <ul>
        <li>
          The SoapySDR keys (<code>antenna</code>, <code>ppm</code>, <code>offset</code>,{' '}
          <code>gain.NAME</code>, <code>set.KEY</code>) are tested for parsing, not yet on a radio.
        </li>
        <li>statsd has been checked against a UDP listener, not side by side with dumphfdl.</li>
      </ul>
      <p>
        If something Observer needs is missing or reads differently, open an issue at{' '}
        <a href="https://github.com/airframesio/xng/issues">github.com/airframesio/xng</a>.
      </p>
    </DocsLayout>
  );
}
