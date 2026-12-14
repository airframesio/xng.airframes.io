import Head from 'next/head';
import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import CodeBlock from '../components/CodeBlock';
import { event } from '../lib/gtag';
import { useReveal } from '../lib/useFx';
import {
  AXIS_TICKS,
  BANDS,
  CHART_RADIOS,
  PLATFORMS,
  RADIOS,
  TIERS,
  amazon,
  axisPos,
  coverage,
} from '../lib/hardware';

const GITHUB = 'https://github.com/airframesio/xng';
const SITE_URL = 'https://xng.airframes.io';
const SOCIAL_IMAGE = `${SITE_URL}/xng-social.png`;
const TITLE = 'Hardware — which SDRs work with xng';
const DESCRIPTION =
  'SDR compatibility for xng: RTL-SDR, Airspy R2, Mini and HF+, SDRplay, HackRF and any SoapySDR radio. What has been tested live, what each radio tunes, and which one to pick for each signal.';

// Amazon links are affiliate links: say so to browsers and search engines.
function BuyLinks({ items, label, onBuy }) {
  return (
    <p className="hw-buy">
      <span className="mono">{label}</span>
      {items.map(([name, asin]) => (
        <a key={asin} href={amazon(asin)} target="_blank" rel="sponsored noopener noreferrer" onClick={onBuy(name)}>
          {name}
        </a>
      ))}
    </p>
  );
}

const pct = (p) => `${(p * 100).toFixed(2)}%`;

const STATS = [
  [String(RADIOS.filter((r) => r.tier === 'live' && r.id !== 'file').length), 'Radios proven on live signals'],
  ['2', 'Native Airspy backends, no shim'],
  ['Any', 'Radio with a SoapySDR module'],
  ['0', 'Radios needed to try it on IQ files'],
];

const SHARING = [
  {
    n: '01',
    name: 'Many channels per radio',
    desc: 'xng channelizes one capture, so a single RTL-SDR can watch twelve ACARS channels. You do not need a dongle per frequency.',
    signal: 'one capture',
  },
  {
    n: '02',
    name: 'Several modes per radio',
    desc: 'Sessions that name the same radio share it. ACARS and VDL2 fit one Airspy R2; AIS and VDES fit one RTL-SDR. xng tells you plainly when they do not fit.',
    signal: 'shared capture',
  },
  {
    n: '03',
    name: 'Several radios per station',
    desc: 'One station file can run a radio per band, each picked by serial number, all feeding the same outputs.',
    signal: 'serial=…',
  },
];

const CELL = {
  yes: { mark: '●', text: 'Tunes this band' },
  part: { mark: '◐', text: 'Partly in range' },
  no: { mark: '–', text: 'Out of range' },
};

const cellState = (radio, band) => coverage(radio, band);

// Only explain the marks the grid actually uses.
const USED_CELLS = new Set(BANDS.flatMap((b) => CHART_RADIOS.map((r) => cellState(r, b))));

function Spectrum() {
  return (
    <div className="spectrum" data-reveal style={{ '--d': '120ms' }}>
      <div className="spectrum__bar mono">
        <span className="dot dot--live" />
        <span>tuning range</span>
        <span className="spectrum__bar-note">10 kHz → 6 GHz · log scale</span>
      </div>
      <div className="spectrum__scroll" tabIndex={0} role="group" aria-label="Tuning range of each radio against the bands xng decodes. The same information is in the table under Pick by signal.">
        <div className="spectrum__plot" aria-hidden="true">
          <div className="spectrum__bands">
            {BANDS.map((b) => {
              const left = axisPos(b.lo);
              const width = Math.max(axisPos(b.hi) - left, 0.004);
              return (
                <div className="spectrum__band" key={b.id} style={{ left: pct(left), width: pct(width) }}>
                  <span className="spectrum__band-label mono" style={{ '--lane': b.lane }}>{b.label}</span>
                </div>
              );
            })}
          </div>

          {CHART_RADIOS.map((r) => (
            <div className="spectrum__row" key={r.id}>
              <span className="spectrum__name">{r.short}</span>
              <div className="spectrum__track">
                {r.ranges.map(([lo, hi, label]) => {
                  const left = axisPos(lo);
                  return (
                    <span
                      className="spectrum__range mono"
                      data-tier={r.tier}
                      key={label}
                      style={{ left: pct(left), width: pct(axisPos(hi) - left) }}
                    >
                      <span>{label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="spectrum__row spectrum__row--axis">
            <span className="spectrum__name" />
            <div className="spectrum__track">
              {AXIS_TICKS.map(([hz, label]) => (
                <span className="spectrum__tick mono" key={label} style={{ left: pct(axisPos(hz)) }}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="spectrum__legend mono">
        {Object.entries(TIERS).map(([id, t]) => (
          <span key={id}>
            <i className="spectrum__swatch" data-tier={id} /> {t.label}
          </span>
        ))}
        <span>
          <i className="spectrum__swatch spectrum__swatch--band" /> Signals xng decodes
        </span>
      </div>
    </div>
  );
}

export default function Hardware() {
  useReveal();
  const track = (action, label, category = 'cta') => () => event({ action, category, label, value: 1 });

  return (
    <>
      <Head>
        <title>{`${TITLE} · xng`}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href={`${SITE_URL}/hardware`} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/hardware`} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content={SOCIAL_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={SOCIAL_IMAGE} />
      </Head>

      <SiteNav />

      <main id="top">
        {/* ---------- hero ---------- */}
        <section className="hero hw-hero">
          <div className="container hw-hero__inner">
            <div className="hero__copy hw-hero__copy" data-reveal>
              <p className="hero__chip mono">
                <span className="dot dot--live" /> Hardware · SDR compatibility
              </p>
              <h1 className="hero__title">
                Bring the radio you <em>already own</em>.
              </h1>
              <p className="hero__sub">
                xng runs on the $30 dongle in your drawer and on the wideband receiver on your
                bench. Here is every radio it can open, how far each one has actually been
                tested, and which to reach for when you know what you want to hear.
              </p>
              <div className="hero__cta">
                <a className="btn btn--primary" href="#radios" onClick={track('hardware_radios', 'hero')}>
                  Find your radio <span className="btn__arrow" aria-hidden="true">&rarr;</span>
                </a>
                <a className="btn btn--ghost" href="#signals" onClick={track('hardware_signals', 'hero')}>
                  Pick by signal
                </a>
              </div>
            </div>

            <Spectrum />
          </div>
        </section>

        {/* ---------- stats ---------- */}
        <section className="stats container" aria-label="Hardware support at a glance">
          {STATS.map(([n, l], i) => (
            <div className="stats__item" key={l} data-reveal style={{ '--d': `${i * 70}ms` }}>
              <span className="stats__num mono">{n}</span>
              <span className="stats__label">{l}</span>
            </div>
          ))}
        </section>

        {/* ---------- radios ---------- */}
        <section className="section" id="radios">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Radios</p>
              <h2 className="section__title">
                What works, and how <em>sure</em> we are.
              </h2>
              <p className="section__lede">
                Every claim here is taken from the xng source and its documentation. A green badge
                means the repository records xng decoding live signals on that radio. Anything
                less certain is labelled as such, because &ldquo;should work&rdquo; and
                &ldquo;has worked&rdquo; are different things.
              </p>
            </header>

            <dl className="hw-tiers" data-reveal>
              {Object.entries(TIERS).map(([id, t]) => (
                <div className="hw-tiers__item" key={id}>
                  <dt>
                    <span className="hw-badge mono" data-tier={id}>{t.label}</span>
                  </dt>
                  <dd>{t.desc}</dd>
                </div>
              ))}
            </dl>

            <div className="hw-grid">
              {RADIOS.map((r, i) => (
                <article className="hw-card" key={r.id} id={r.id} data-tier={r.tier} data-reveal style={{ '--d': `${(i % 2) * 70}ms` }}>
                  <div className="hw-card__head">
                    <span className="hw-badge mono" data-tier={r.tier}>{r.tierLabel || TIERS[r.tier].label}</span>
                    <span className="hw-card__backend mono">{r.backend}</span>
                  </div>
                  <h3>{r.name}</h3>
                  <code className="hw-card__selector mono">{r.selector}</code>
                  <p className="hw-card__best">{r.best}</p>
                  <dl className="hw-card__specs">
                    {r.specs.map(([k, v]) => (
                      <div key={k}>
                        <dt className="mono">{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {r.proof && (
                    <p className="hw-card__note hw-card__note--proof">
                      <span className="mono">Proof</span> {r.proof}
                    </p>
                  )}
                  {r.caveat && (
                    <p className="hw-card__note">
                      <span className="mono">Know</span> {r.caveat}
                    </p>
                  )}
                  {r.buy && <BuyLinks items={r.buy} label="Buy on Amazon" onBuy={(n) => track('hardware_buy', n, 'outbound_link')} />}
                </article>
              ))}
            </div>

            <p className="hw-foot" data-reveal>
              Tuning ranges for the RTL-SDR, SDRplay and HackRF are the makers&rsquo; published
              figures. xng reaches those radios through SoapySDR and does not check them. The
              Airspy ranges are the ones xng&rsquo;s native backends enforce.
            </p>
            <p className="hw-foot" id="affiliate" data-reveal>
              Amazon links on this page are affiliate links: Airframes earns a small commission
              on qualifying purchases at no cost to you, and it helps pay for the servers. They
              are the same products the{' '}
              <a href="https://docs.airframes.io/docs/hardware" target="_blank" rel="noopener noreferrer">Airframes hardware guide</a>{' '}
              recommends. Airspy and SDRplay radios are not sold on Amazon by their makers, so
              buy those from{' '}
              <a href="https://airspy.com/purchase/" target="_blank" rel="noopener noreferrer">Airspy&rsquo;s</a> and{' '}
              <a href="https://www.sdrplay.com/distributors/" target="_blank" rel="noopener noreferrer">SDRplay&rsquo;s</a> own dealers.
            </p>
          </div>
        </section>

        {/* ---------- pick by signal ---------- */}
        <section className="modes section" id="signals">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Pick by signal</p>
              <h2 className="section__title">
                Start from what you want to <em>hear</em>.
              </h2>
              <p className="section__lede">
                The grid shows which radios can tune each band. A green dot means the
                radio reaches that band. How far each radio has been tested is on its card above. The last column is the practical advice, including where sample rate
                decides the matter.
              </p>
            </header>

            <div className="hw-matrix-wrap" data-reveal tabIndex={0} role="region" aria-label="Which radio tunes which band">
              <table className="hw-matrix">
                <thead>
                  <tr>
                    <th scope="col">Band</th>
                    {CHART_RADIOS.map((r) => (
                      <th scope="col" key={r.id} className="hw-matrix__radio">{r.short}</th>
                    ))}
                    <th scope="col">What to use</th>
                  </tr>
                </thead>
                <tbody>
                  {BANDS.map((b) => (
                    <tr key={b.id}>
                      <th scope="row">
                        <span className="hw-matrix__band">{b.signals}</span>
                        <span className="hw-matrix__range mono">{b.range}</span>
                      </th>
                      {CHART_RADIOS.map((r) => {
                        const state = cellState(r, b);
                        return (
                          <td key={r.id} className="hw-matrix__cell" data-c={state}>
                            <span aria-hidden="true">{CELL[state].mark}</span>
                            <span className="sr-only">{CELL[state].text}</span>
                          </td>
                        );
                      })}
                      <td className="hw-matrix__pick">
                        {b.pick}
                        {b.gear && <BuyLinks items={b.gear} label="Gear on Amazon" onBuy={(n) => track('hardware_buy', n, 'outbound_link')} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="hw-key mono" data-reveal>
              {Object.entries(CELL).filter(([id]) => USED_CELLS.has(id)).map(([id, c]) => (
                <span key={id} data-c={id}>
                  <i aria-hidden="true">{c.mark}</i> {c.text}
                </span>
              ))}
            </div>

            <div style={{ marginTop: '1.6rem' }} data-reveal>
              <Link className="btn btn--ghost" href="/docs/modes" onClick={track('hardware_modes_docs', 'signals')}>
                Every mode and its band <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- sharing ---------- */}
        <section className="section" id="sharing">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Fewer dongles</p>
              <h2 className="section__title">
                One radio goes a <em>long</em> way.
              </h2>
              <p className="section__lede">
                Most decoders want a radio each. xng decodes many channels from a single capture
                and lets modes that sit in the same band share it, so check what one radio can
                carry before you buy a second.
              </p>
            </header>
            <div className="feature-grid">
              {SHARING.map((f, i) => (
                <article className="feature" key={f.name} data-reveal style={{ '--d': `${i * 70}ms` }}>
                  <span className="feature__n mono">{f.n}</span>
                  <h3>{f.name}</h3>
                  <p>{f.desc}</p>
                  <span className="feature__signal mono">{f.signal}</span>
                </article>
              ))}
            </div>
            <div className="hw-code" data-reveal>
              <CodeBlock
                lang="bash"
                title="see what xng can open"
                code={`# List every radio xng can see, native backends first
xng devices

# Let it sweep the bands on the one you have
xng scan --sdr driver=rtlsdr --modes acars,vdl2,ais

# No radio yet? Decode a recording
xng decode capture.cf32 -r 2400000 -c 131.500M --channels 131.550,131.425`}
              />
              <CodeBlock
                lang="toml"
                title="station.toml: two modes, one Airspy R2"
                code={`[[session]]
sdr = "driver=airspy"
mode = "acars"
channels = ["131.525", "131.725", "131.825"]

[[session]]
sdr = "driver=airspy"   # the same radio: one 10 MS/s capture
mode = "vdl2"           # plan channels that fit beside ACARS`}
              />
            </div>
          </div>
        </section>

        {/* ---------- platforms ---------- */}
        <section className="download section" id="platforms">
          <div className="container">
            <header className="section__head" data-reveal>
              <p className="section__ch mono">Drivers</p>
              <h2 className="section__title">
                How each build reaches your <em>radio</em>.
              </h2>
              <p className="section__lede">
                The same radio can take a different path depending on how you installed xng.
                When a native backend is present its driver name routes to it automatically;
                add <code className="hw-inline mono">backend=soapy</code> to force the SoapySDR path.
              </p>
            </header>
            <div className="hw-platforms">
              {PLATFORMS.map((p, i) => (
                <article className="download-card hw-platform" key={p.name} data-reveal style={{ '--d': `${i * 80}ms` }}>
                  <span className="download-card__platform">{p.name}</span>
                  <span className="download-card__kind mono">{p.kind}</span>
                  <span className="download-card__detail">{p.detail}</span>
                </article>
              ))}
            </div>
            <div style={{ marginTop: '1.6rem' }} data-reveal>
              <Link className="btn btn--ghost" href="/docs/install" onClick={track('hardware_install_docs', 'platforms')}>
                Installation guide <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ---------- report ---------- */}
        <section className="source section" id="report">
          <div className="container source__grid">
            <div className="source__brand" data-reveal>
              <h2>Got it working on something else?</h2>
              <p>
                This page only claims what the repository can back up, so several radios that
                probably work fine are still marked unverified. If you run xng on a HackRF, an
                SDRplay, a LimeSDR or anything not listed, tell us what you decoded and we will
                move it up a tier.
              </p>
            </div>
            <div className="source__links">
              <a href={`${GITHUB}/issues`} target="_blank" rel="noopener noreferrer" className="source-link" data-reveal onClick={track('hardware_report', 'issues', 'outbound_link')}>
                <span>Report a radio</span>
                <p>Open an issue with the radio, the mode and what xng decoded.</p>
                <strong className="mono">Open</strong>
              </a>
              <Link href="/docs/troubleshooting" className="source-link" data-reveal style={{ '--d': '80ms' }} onClick={track('hardware_troubleshooting', 'report')}>
                <span>Nothing decoding?</span>
                <p>No devices found, gain, sample rate and antenna checks.</p>
                <strong className="mono">Open</strong>
              </Link>
              <Link href="/docs/inputs-outputs" className="source-link" data-reveal style={{ '--d': '160ms' }} onClick={track('hardware_inputs_docs', 'report')}>
                <span>Inputs &amp; outputs</span>
                <p>Driver strings, IQ file formats and wrapping other decoders.</p>
                <strong className="mono">Open</strong>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
