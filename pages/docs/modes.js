import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { MODES, MODE_COUNT, GROUPS, MATURITY, FEED, XNG_VERSION, byGroup, countBy } from '../../lib/modes';

const FEED_SHORT = {
  yes: 'Yes',
  atc: 'ATC network',
  partners: 'Never (ADS-B networks)',
  pending: 'Not yet',
  optin: 'Opt-in',
  local: 'Local only',
};

export default function Modes() {
  const offair = countBy('maturity', 'offair');
  const synthetic = countBy('maturity', 'synthetic');

  return (
    <DocsLayout
      slug="modes"
      title="Modes & decoders"
      lede={`xng ${XNG_VERSION} has ${MODE_COUNT} decoder modes, each its own crate and each feeding the same outputs. This page says exactly how far each one has been proven, and whether its data reaches Airframes.`}
    >
      <p>
        You select a decoder with <code>--mode &lt;name&gt;</code> on the CLI, or <code>mode = "…"</code> in a{' '}
        <Link href="/docs/configuration">station file</Link>. Every multi-channel mode decodes any number of
        channels from one capture, and modes whose channels fit in the same capture can share one radio. For
        head-to-head numbers against acarsdec, dumpvdl2, readsb, AIS-catcher and the rest, see{' '}
        <Link href="/docs/compare">How xng compares</Link>.
      </p>

      <h2>Maturity, plainly</h2>
      <p>
        Every decode core is anchored to a public spec or to a reference decoder’s own test vectors. What
        varies is how far the demodulator has been proven on real signals. Today {offair} modes are{' '}
        <strong>off-air</strong> and {synthetic} are <strong>synthetic</strong>.
      </p>
      <div className="deflist">
        <div className="deflist__row">
          <code>{MATURITY.offair.mark} off-air</code>
          <p>
            <strong>Decoded from real recordings or live radio.</strong> Most of these are also fenced by a CI
            floor on a vendored capture.
          </p>
        </div>
        <div className="deflist__row">
          <code>{MATURITY.synthetic.mark} synthetic IQ</code>
          <p>
            <strong>Decode core proven, demod only on generated signals.</strong> Useful and tested, but nobody
            has shown it on a real recording yet. Expect rough edges.
          </p>
        </div>
      </div>

      <h2 id="airframes-feeding">Airframes feeding</h2>
      <p>
        <code>--feed-airframes</code> sends every mode that has an Airframes ingest. The Feed column below
        says where each mode stands:
      </p>
      <ul>
        <li>
          <strong>Yes</strong>: ACARS, VDL2, HFDL, Aero (L and C), STD-C, Iridium, AIS and radiosondes.
          The gateway also lists ADS-L, APRS, ATCS, DME, DSC, EOT, FLEX, MeshCore, Meshtastic, NAVTEX,
          POCSAG, SARSAT and VDES. Acceptance and public display are separate. Check <code>xng airframes ingests</code> for live availability.
        </li>
        <li>
          <strong>ATC network</strong>: airband voice, through <Link href="/docs/atc-feeding">xng atc</Link>.
        </li>
        <li>
          <strong>Not yet</strong>: decoded locally, no Airframes ingest so far. This includes ITC, FANET, FT8, FT4 and WSPR.
        </li>
        <li>
          <strong>Opt-in</strong>: drone detections (<code>rid-wifi</code>, <code>rid-bt</code>,{' '}
          <code>dji-droneid</code>, <code>drone-link</code>, <code>drone-rf</code>, <code>fpv</code>). A drone
          report says where someone nearby is flying, and Remote ID also says where the pilot stands, so
          they are never fed unless you ask. Since v0.37.0, <code>--airframes-drones</code> with{' '}
          <code>--feed-airframes</code>, or <code>drones = true</code> under{' '}
          <code>[outputs.airframes]</code>, turns it on for all six. They go through the feed gateway once
          it lists those modes; <code>xng airframes ingests</code> shows what it takes today.
        </li>
        <li>
          <strong>Never</strong>: ADS-B and UAT. Airframes doesn’t ingest them; send Beast or SBS to the ADS-B
          networks instead.
        </li>
        <li>
          <strong>Local only</strong>: time signals, VOR and ILS, the analog video picture and the Bluetooth
          scanning modes (<code>ble</code>, <code>ble5</code>, <code>bt-classic</code>) are measurements for
          your own station. Remote ID over Bluetooth is under Opt-in, above.
        </li>
      </ul>

      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2>{g.title}</h2>
          <div className="table-wrap">
            <table className="modes-table">
              <thead>
                <tr>
                  <th>--mode</th>
                  <th>Signal</th>
                  <th>Decodes</th>
                  <th>Proven</th>
                  <th>Feed</th>
                </tr>
              </thead>
              <tbody>
                {byGroup(g.id).map((m) => (
                  <tr key={m.flag}>
                    <td>
                      <code>{m.flag}</code>
                    </td>
                    <td>
                      {m.name}
                      <br />
                      <span className="muted">{m.spec}</span>
                      <br />
                      <span className="muted">{m.band}</span>
                    </td>
                    <td>
                      {m.decodes}
                      {m.coming && (
                        <>
                          {' '}
                          <em>In review: {m.coming.join('; ').toLowerCase()}.</em>
                        </>
                      )}
                    </td>
                    <td className="nowrap">
                      {MATURITY[m.maturity].mark} {MATURITY[m.maturity].label}
                    </td>
                    <td title={FEED[m.feed]}>{FEED_SHORT[m.feed]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <Callout type="note">
        <p>
          <code>xng extern</code> also wraps external decoders (acarsdec, dumpvdl2 and others) as a second-class
          path. They get every xng output and the shared application layer, but they are not counted as modes
          here.
        </p>
      </Callout>

      <h2>The shared application layer</h2>
      <p>
        The reason one message model matters: ARINC 622 ADS-C positions and CPDLC render as readable text,
        like <code>REQUEST CLIMB TO FL360</code>, the same way whether the ACARS arrived over VHF, VDL2, HFDL,
        Inmarsat Aero or Iridium SBD. The same goes for OOOI times, positions sent as free text, H1 weather
        observations, loadsheets, gates, and maintenance and engine reports. Decode it once, get it everywhere.
      </p>

      <h2>Picking channels</h2>
      <p>Each mode ships a built-in frequency plan, so the simplest invocation is just a mode name:</p>
      <CodeBlock
        lang="bash"
        code={`xng tui --sdr driver=rtlsdr --mode vdl2        # uses the VDL2 plan
xng listen --sdr driver=rtlsdr --mode ais \\
    -r 2400000 -c 162.000M --channels 161.975,162.025`}
      />
      <p>
        For hardware and antenna requirements per band, see <Link href="/docs/inputs-outputs">Inputs &amp; outputs</Link>;
        for full command lines per mode, see <Link href="/docs/recipes">Recipes</Link>.
      </p>
    </DocsLayout>
  );
}
