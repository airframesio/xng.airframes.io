import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import Callout from '../../components/Callout';
import { MODES, MODE_COUNT, GROUPS, VERDICTS, FEED, MATURITY, XNG_VERSION, byGroup, countBy } from '../../lib/modes';

function Verdict({ v }) {
  return (
    <span className="verdict mono" data-v={v}>
      {VERDICTS[v]}
    </span>
  );
}

function Vs({ list }) {
  if (!list.length) return <span className="muted">nothing comparable</span>;
  return list.join(', ');
}

export default function Compare() {
  const ahead = countBy('verdict', 'ahead');
  const level = countBy('verdict', 'level');
  const behind = countBy('verdict', 'behind');
  const unproven = countBy('verdict', 'unproven');

  return (
    <DocsLayout
      slug="compare"
      title="How xng compares"
      lede={`All ${MODE_COUNT} modes against the open tools people already run, with the numbers where we have them. As of v${XNG_VERSION} xng is measured ahead of acarsdec, dumpvdl2, dumphfdl, JAERO, readsb, gr-iridium, iridium-observatory, AIS-catcher, auto_rx, Dire Wolf, RTLSDR-Airband and the ITC monitors itcmon and OpenITC on shared recordings, and ahead of dump978-fa on a generated UAT signal. Where it is level or simply unproven, we say that too.`}
    >
      <p>
        Every number on this page comes from the xng repository at v{XNG_VERSION}: the benchmark notes
        (<code>docs/notes/BENCHMARKS.md</code>), the per-mode notes in <code>docs/notes/</code> and the
        floors in <code>bench/baselines.json</code>, which CI enforces on every pull request. A head-to-head
        means both decoders ran on the same recording; where the other tool’s number is its published one
        and not a rerun, the card says so. Where we only have synthetic IQ, the verdict is
        <strong> Unproven</strong> or the comparison says so, because a decoder that works on generated
        signals can still fail on a real one.
      </p>

      <h2>The scorecard</h2>
      <div className="scorecard" aria-label="Verdict totals">
        <div className="scorecard__item" data-v="ahead">
          <span className="mono">{ahead}</span> ahead
        </div>
        <div className="scorecard__item" data-v="level">
          <span className="mono">{level}</span> level
        </div>
        <div className="scorecard__item" data-v="behind">
          <span className="mono">{behind}</span> behind
        </div>
        <div className="scorecard__item" data-v="unproven">
          <span className="mono">{unproven}</span> unproven
        </div>
      </div>
      <div className="deflist">
        <div className="deflist__row">
          <Verdict v="ahead" />
          <p>Measured ahead of the best open tool on the same signal, or clearly does more of the same job.</p>
        </div>
        <div className="deflist__row">
          <Verdict v="level" />
          <p>Within a few percent on the same recording, or the same output.</p>
        </div>
        <div className="deflist__row">
          <Verdict v="behind" />
          <p>The other tool is the better choice today for this mode alone.</p>
        </div>
        <div className="deflist__row">
          <Verdict v="unproven" />
          <p>No real-signal measurement yet, so there is nothing honest to compare.</p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th>--mode</th>
              <th>Compared with</th>
              <th>Head to head</th>
              <th>Verdict</th>
            </tr>
          </thead>
          <tbody>
            {MODES.map((m) => (
              <tr key={m.flag}>
                <td>
                  <a href={`#${m.flag}`}>
                    <code>{m.flag}</code>
                  </a>
                </td>
                <td>
                  <Vs list={m.vs} />
                </td>
                <td>{m.measured}</td>
                <td>
                  <Verdict v={m.verdict} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Across every mode</h2>
      <h3>Where xng wins</h3>
      <ul>
        <li>
          <strong>One program, {MODE_COUNT} modes.</strong> The alternative is acarsdec, dumpvdl2, dumphfdl,
          JAERO, gr-iridium, AIS-catcher, readsb, dump978, auto_rx, multimon-ng, Dire Wolf, RTLSDR-Airband,
          itcmon for rail and, for drones, a Remote ID receiver, a DJI DroneID script and an FPV scanner, each with its own CLI,
          output format and update cycle.
        </li>
        <li>
          <strong>One radio, many channels, several modes.</strong> A polyphase channelizer pulls any number of
          channels from one capture, and modes that fit in the same capture share the radio (ACARS and VDL2 on
          one Airspy, sondes beside AIS). Most single-mode tools want a radio each. In v0.36.0 a 16-channel
          ACARS plan on a 10 MS/s capture costs about 12% of a core, down from 45%, and plans at 12.5 to 20 MS/s
          now run.
        </li>
        <li>
          <strong>One message model and one set of outputs.</strong> JSON, MQTT, ZMQ, Prometheus, SBS, Beast,
          NMEA, GSMTAP, the drop-in acarsdec, dumpvdl2, dumphfdl, JAERO, iridium-toolkit and AIS-catcher
          formats work the same for every mode, and so does Airframes feeding for the modes that
          have an Airframes ingest (see the <Link href="/docs/modes#airframes-feeding">feed status</Link>).
        </li>
        <li>
          <strong>The deepest ACARS application layer we know of</strong>, shared by every carrier: VHF, VDL2,
          HFDL, Inmarsat Aero and Iridium SBD all get the same ADS-C, CPDLC, OOOI, weather, loadsheet, gate
          and maintenance decoding.
        </li>
        <li>
          <strong>Tools the others don’t have:</strong> a scanner that writes the command line for you, a site
          survey with gain tuning, a terminal UI with spectrum and waterfall, a web dashboard with one map for
          aircraft, vessels, drones and their operators, beacons and mesh nodes, live analog drone video in
          the browser, and a desktop app for macOS, Windows and Linux.
        </li>
        <li>
          <strong>Benchmarks that can’t quietly slip.</strong> Every count-gated benchmark is a CI floor, and
          every crate has a provenance file saying where its knowledge came from.
        </li>
        <li>
          <strong>MIT or Apache-2.0.</strong> Most of the tools it replaces are GPL. xng’s cores are written
          from public specs or ported from permissive projects, never copied from GPL code.
        </li>
      </ul>

      <h3>Where xng falls short</h3>
      <ul>
        <li>
          <strong>
            {countBy('maturity', 'synthetic')} of {MODE_COUNT} modes have only seen generated signals.
          </strong>{' '}
          Their decode cores match specs and reference vectors, but nobody has yet shown them working on a
          real recording. Several of the off-air modes rest on one or two short recordings, and the cards
          below say which.
        </li>
        <li>
          <strong>{unproven} modes have no honest head-to-head yet.</strong> That includes most of the drone
          and Bluetooth modes, which arrived in v0.36.0: the tools they would be compared with either
          need their own hardware or could not be run on a recording.
        </li>
        <li>
          <strong>Breadth is not depth.</strong> xng now out-decodes most of the specialist tools on the
          benchmark recordings, but for a station that does one thing the specialist is often still the
          safer choice: readsb with tar1090 and MLAT for 1090, AIS-catcher for its range of AIS outputs and community feeds,
          auto_rx for chasing radiosondes, Dire Wolf as a full APRS TNC, JAERO for Inmarsat voice.
        </li>
        <li>
          <strong>Young.</strong> xng is pre-1.0. The tools above have years of field use on thousands of
          stations, and ecosystems (tar1090, graphs1090, SondeHub, APRS-IS, LiveATC) that grew around them.
        </li>
        <li>
          <strong>Receive only.</strong> xng never transmits: no APRS digipeater or iGate, no mesh node, no
          MLAT solver of its own.
        </li>
        <li>
          <strong>Not every mode feeds Airframes yet.</strong> {countBy('feed', 'pending')} modes decode
          locally but have no Airframes ingest:{' '}
          {MODES.filter((m) => m.feed === 'pending')
            .map((m) => m.flag)
            .join(', ')}
          . Drone detections are a separate case: they are off by default and go to Airframes only when
          you turn them on with <code>--airframes-drones</code>, once the feed gateway lists those modes. ADS-B
          and UAT are never fed to Airframes by design (send them to ADS-B networks; compare them on{' '}
          <a href="https://adsb.world/" target="_blank" rel="noopener">ADSB.world</a>), and the
          Bluetooth, analog video, time, VOR and ILS modes are local measurements.
        </li>
      </ul>

      <Callout type="note">
        <p>
          Want to check a claim? The benchmark captures, the harnesses and the competitor command lines are in{' '}
          <a href="https://github.com/airframesio/xng/tree/master/bench">bench/</a>, and every per-mode note
          lists its oracle and its known gaps. If you can beat a number, open an issue with the recording.
        </p>
      </Callout>

      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2>{g.title}</h2>
          {byGroup(g.id).map((m) => (
            <div className="vs-card" key={m.flag} id={m.flag}>
              <div className="vs-card__head">
                <h3>
                  {m.name} <code>{m.flag}</code>
                </h3>
                <Verdict v={m.verdict} />
              </div>
              <p className="vs-card__meta mono">
                {m.band} · {MATURITY[m.maturity].mark} {MATURITY[m.maturity].label} · {FEED[m.feed]}
              </p>
              <p>
                <strong>Compared with:</strong> <Vs list={m.vs} />. <strong>Measured:</strong> {m.measured}
              </p>
              <div className="vs-card__cols">
                <div>
                  <h4>Where xng wins</h4>
                  <ul>
                    {m.wins.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Where it falls short</h4>
                  <ul>
                    {m.shortfalls.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
              {m.coming && (
                <div className="vs-card__coming">
                  <h4>Coming (in review, not yet released)</h4>
                  <ul>
                    {m.coming.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </section>
      ))}

      <p>
        For what each mode decodes and how to run it, see <Link href="/docs/modes">Modes &amp; decoders</Link>.
      </p>
    </DocsLayout>
  );
}
