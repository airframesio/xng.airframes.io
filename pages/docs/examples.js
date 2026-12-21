import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { examples } from '../../lib/examples';
import { amazon } from '../../lib/hardware';

export default function Examples() {
  return (
    <DocsLayout slug="examples" title="Common tasks" lede="Pick one thing to try. Each test stands alone. Only the last step sends a feed to Airframes.">
      <div className="task-links">{examples.map(item =>
        <a key={item.id} href={'#' + item.id}>{item.label}</a>)}
        <a href="#recording">Try a recording</a><a href="#scan">Find channels</a><a href="#feed">Start feeding</a>
      </div>
      <p>Already have a working receiver? <Link href="/docs/migrate">Convert its command</Link> or
        use a saved log. For live examples run <code>xng devices</code> first. With several radios,
        select one by serial, such as <code>driver=rtlsdr,serial=00000002</code>. Stop each test with Ctrl-C before reusing the SDR.</p>
      {examples.map(item => (
        <section className="task" key={item.id}>
          <h2 id={item.id}>{item.title}</h2>
          <p>{item.before}</p>
          <CodeBlock code={item.code} />
          <p><strong>Check your result.</strong> {item.after}</p>
          {item.id === 'hfdl' && <p><Link href="/docs/hfdl-observer">Keep Observer’s listener, logs and statistics</Link></p>}
        </section>
      ))}
      <h2 id="recording">Decode a real HFDL recording without a radio</h2>
      <p>Download the <a href="https://raw.githubusercontent.com/airframesio/xng/v0.43.2/crates/xng-mode-hfdl/tests/data/hfdl_21931khz_8s.i16">eight-second IQ sample</a> from
        the 0.43.2 test suite. Run this in the download folder. The recording is 24,000 samples per second, signed 16-bit IQ.</p>
      <CodeBlock code="xng decode hfdl_21931khz_8s.i16 --format cs16 --mode hfdl -r 24000 -c 21931k --channels 21931k --hfdl-output -" />
      <p>Look for one JSON object containing <code>Riverhead</code> and <code>frame_index</code> 2397.
        The dash prints the packet locally. Keep replay data off live feeds.
        See the <a href="https://github.com/airframesio/xng/blob/v0.43.2/crates/xng-mode-hfdl/tests/data/README.md">SigIDWiki recording credits and CC BY-SA terms</a>.</p>
      <h2 id="scan">Find active channels nearby</h2>
      <CodeBlock code="xng scan --sdr driver=rtlsdr --modes acars,vdl2,ais --dwell 120 --out scan.json" />
      <p>Watch for frequencies with decoded traffic. Use the suggested tuning for one mode at a time.
        If the scan is quiet, check your antenna band and try <Link href="/docs/troubleshooting">the reception checks</Link>.</p>

      <h2 id="feed">Send a working channel to Airframes</h2>
      <Callout type="note"><p>This step sends live data off your computer. Replace <code>MY-ACARS</code> with your station ID.
        Skip it if a router or another app already forwards this stream.</p></Callout>
      <CodeBlock code="xng listen --sdr driver=rtlsdr --mode acars -r 2400000 -c 131.5M --channels 131.550M,131.725M --feed-airframes --station-id MY-ACARS" />
      <p>Check the latest message time on <a href="https://docs.airframes.io/docs/feeding/your-station/">your station</a>.
        Run <code>xng airframes ingests</code> to see what the gateway accepts. For continuous operation use a <Link href="/docs/configuration">station file</Link>.</p>

      <h2 id="next">Choose your next step</h2>
      <p>Try <Link href="/docs/atc-quickstart">local tower audio</Link>, <Link href="/docs/recipes">satellite and recording recipes</Link> or
        the <a href="https://docs.airframes.io/docs/xng/sonde-station/">weather balloon guide</a>.</p>
      <p>Use your existing receiver first. For VHF, an <a href={amazon('B0CD745394')} rel="sponsored nofollow">RTL-SDR Blog V4</a> and
        a matching antenna are enough to start. For HF, try a wire or an <a href={amazon('B0BRMY8P8B')} rel="sponsored nofollow">active loop</a> with an HF-capable radio.
        Check <Link href="/hardware">frequency coverage</Link> before buying.</p>
      <p className="muted">These are Amazon affiliate links. As an Amazon Associate, Airframes earns from qualifying purchases.</p>
    </DocsLayout>
  );
}
