import Head from 'next/head';
import Link from 'next/link';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';
import CodeBlock from '../components/CodeBlock';
import { event } from '../lib/gtag';
import { useReveal } from '../lib/useFx';
import { RELEASE_VERSION } from '../lib/modes';
import { DOCKER, PLATFORMS, RELEASES_URL, RELEASE_TAG_URL, assetUrl } from '../lib/downloads';

const osId = (os) => os.toLowerCase();

function ArchRow({ os, a, onFile }) {
  return (
    <div className="dl-arch" data-pending={a.pending ? 'true' : undefined}>
      <div className="dl-arch__head">
        <h3 className="dl-arch__name">{a.arch}</h3>
        <span className="dl-arch__detail">{a.detail}</span>
        {a.pending && <span className="dl-badge mono">Not prebuilt yet</span>}
      </div>
      {a.pending ? (
        <p className="dl-arch__note">
          {a.note}{' '}
          {a.link.href.startsWith('/') ? (
            <Link href={a.link.href}>{a.link.label} &rarr;</Link>
          ) : (
            <a href={a.link.href} onClick={onFile(`${os}-${a.arch}-fallback`)}>
              {a.link.label} &rarr;
            </a>
          )}
        </p>
      ) : (
        <>
          {a.note && <p className="dl-arch__note">{a.note}</p>}
          <ul className="dl-files">
            {a.files.map((f) => (
              <li key={f.name}>
                <a className="dl-file" href={assetUrl(f.name)} data-kind={f.kind} onClick={onFile(f.name)}>
                  <span className="dl-file__label">{f.label}</span>
                  <span className="dl-file__name mono">{f.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function Download() {
  useReveal();
  const track = (action, label, category = 'cta') => () => event({ action, category, label, value: 1 });
  const onFile = (name) => track('download_file', name, 'outbound_link');

  return (
    <>
      <Head>
        <link rel="icon" href="/favicon.svg" />
      </Head>

      <SiteNav />

      <main id="top">
        <section className="hero hw-hero dl-hero">
          <div className="container hw-hero__inner">
            <div className="hero__copy hw-hero__copy" data-reveal>
              <p className="hero__chip mono">
                <span className="dot dot--live" /> Download · v{RELEASE_VERSION}
              </p>
              <h1 className="hero__title">
                Get xng for your <em>computer</em>.
              </h1>
              <p className="hero__sub">
                Linux, macOS and Windows, on x86 and ARM. Every file below comes straight from
                the v{RELEASE_VERSION} release on GitHub, with checksums. Get the command line
                program, the desktop app, or both.
              </p>
              <div className="hero__cta">
                <a className="btn btn--primary" href={RELEASES_URL} target="_blank" rel="noopener noreferrer" onClick={track('releases_click', 'download_hero', 'outbound_link')}>
                  All releases on GitHub <span className="btn__arrow" aria-hidden="true">&rarr;</span>
                </a>
                <Link className="btn btn--ghost" href="/docs/install" onClick={track('install_docs', 'download_hero')}>
                  Installation guide
                </Link>
              </div>
              <nav className="dl-jump mono" aria-label="Jump to a platform">
                {PLATFORMS.map((p) => (
                  <a key={p.os} href={`#${osId(p.os)}`}>{p.os}</a>
                ))}
                <a href="#docker">Docker</a>
                <a href="#desktop">Desktop app</a>
                <a href="#verify">Checksums</a>
              </nav>
            </div>
          </div>
        </section>

        <section className="section dl-platforms" aria-label="Downloads by platform">
          <div className="container dl-grid">
            {PLATFORMS.map((p, i) => (
              <article className="dl-os" id={osId(p.os)} key={p.os} data-reveal style={{ '--d': `${i * 70}ms` }}>
                <header className="dl-os__head">
                  <h2 className="dl-os__name">{p.os}</h2>
                  <p className="dl-os__blurb">{p.blurb}</p>
                </header>
                {p.arches.map((a) => (
                  <ArchRow key={a.arch} os={osId(p.os)} a={a} onFile={onFile} />
                ))}
              </article>
            ))}

            <article className="dl-os" id="docker" data-reveal style={{ '--d': '210ms' }}>
              <div className="dl-docker__copy">
                <header className="dl-os__head">
                  <h2 className="dl-os__name">Docker</h2>
                  <p className="dl-os__blurb">
                    A multi-arch image ({DOCKER.arches}) published with every release. Pass your
                    radio through with <code>--device /dev/bus/usb</code>.
                  </p>
                </header>
                <a className="dl-more mono" href={DOCKER.href} target="_blank" rel="noopener noreferrer" onClick={track('docker_click', 'download', 'outbound_link')}>
                  {DOCKER.image} on GitHub &rarr;
                </a>
              </div>
              <CodeBlock
                lang="bash"
                title="docker"
                code={`docker run --rm ${DOCKER.image}:latest --version

# A station whose file sets http = "0.0.0.0:8080" under [outputs]
docker run -d --name xng --device /dev/bus/usb -p 8080:8080 \\
  -v "$PWD/station.toml:/etc/xng/station.toml:ro" \\
  ${DOCKER.image}:latest station /etc/xng/station.toml`}
              />
            </article>
          </div>
        </section>

        <section className="section dl-extra" id="desktop">
          <div className="container dl-extra__grid">
            <div data-reveal>
              <p className="section__ch mono">Desktop app</p>
              <h2 className="section__title">The same decoders, in a <em>window</em>.</h2>
              <p className="section__lede">
                xng Desktop opens a radio or a recording, lets you pick a signal, and shows the
                map, the messages and the spectrum. It runs the same decoders as the command
                line program. The .dmg, the Windows installer and the Linux .deb above
                install it.
              </p>
            </div>
            <div data-reveal style={{ '--d': '80ms' }}>
              <p className="section__ch mono">Every install</p>
              <h2 className="section__title">Comes with a <em>web dashboard</em>.</h2>
              <p className="section__lede">
                Add <code>--http 0.0.0.0:8080</code> to any command and open the page in a browser:
                a live map of everything xng decodes, with the message log, radio health,
                airband audio and radiosonde pages.
              </p>
              <Link className="btn btn--ghost" href="/docs/web-ui" onClick={track('webui_docs', 'download')}>
                See the dashboard <span className="btn__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="section dl-verify" id="verify">
          <div className="container dl-extra__grid">
            <div data-reveal>
              <p className="section__ch mono">Checksums</p>
              <h2 className="section__title">Check the <em>download</em>.</h2>
              <p className="section__lede">
                Every release has a <code>SHA256SUMS</code> file. Put it next to the files you
                downloaded and check them. On Windows, compare the output of{' '}
                <code>Get-FileHash</code> with the line for your file.
              </p>
              <p className="dl-links">
                <a href={assetUrl('SHA256SUMS')} onClick={onFile('SHA256SUMS')}>SHA256SUMS</a>
                <a href={RELEASE_TAG_URL} target="_blank" rel="noopener noreferrer" onClick={track('release_notes', 'download', 'outbound_link')}>
                  v{RELEASE_VERSION} release notes
                </a>
                <Link href="/docs/install#build-from-source">Build from source</Link>
              </p>
            </div>
            <div data-reveal style={{ '--d': '80ms' }}>
              <CodeBlock
                lang="bash"
                title="verify"
                code={`# Linux and macOS
sha256sum -c SHA256SUMS --ignore-missing
shasum -a 256 -c SHA256SUMS --ignore-missing    # macOS

# Windows (PowerShell)
Get-FileHash .\\xng-v${RELEASE_VERSION}-x86_64-pc-windows-msvc.zip`}
              />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
