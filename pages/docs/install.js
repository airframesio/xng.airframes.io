import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { XNG_VERSION, RELEASE_VERSION, RELEASE_PENDING } from '../../lib/modes';

export default function Install() {
  return (
    <DocsLayout
      slug="install"
      title="Installation"
      lede="Most people never touch a compiler — grab a prebuilt binary, the Debian package, or the Docker image. Building from source is one cargo command when you want it."
    >
      <Callout type="tip">
        <p>
          Not sure which to pick? On a Raspberry Pi or Ubuntu box, use the <strong>.deb</strong> —
          it pulls in the radio runtime libraries for you. On macOS, use the <strong>tarball</strong>.
          To run it in containers, use the <strong>Docker image</strong>.
        </p>
      </Callout>

      <h2>Prebuilt releases</h2>
      <p>
        The <Link href="/download">Download page</Link> links every file of the latest release by
        operating system and architecture. They all come from{' '}
        <a href="https://github.com/airframesio/xng/releases/latest" target="_blank" rel="noopener noreferrer">
          GitHub Releases
        </a>
        : Linux <code>x86_64</code>, <code>arm64</code> and <code>armhf</code> tarballs, macOS tarballs for
        Apple Silicon and Intel, Windows zips for <code>x86_64</code> and ARM64, Debian/Ubuntu/Pi OS{' '}
        <code>.deb</code> packages, the xng desktop app (macOS <code>.dmg</code> and Windows installer for
        both architectures, Linux <code>.deb</code>), and a <code>SHA256SUMS</code> file. Every file is also
        listed on the <Link href="/download">Download page</Link>.
      </p>

      {RELEASE_PENDING && (
        <Callout type="note">
          v{XNG_VERSION} is being released. Until its packages are published, the downloads are v{RELEASE_VERSION},
          which may lack the changes described for v{XNG_VERSION}.
        </Callout>
      )}

      <h3>Debian, Ubuntu, Raspberry Pi</h3>
      <p>The package declares its runtime dependencies, so <code>apt</code> installs SoapySDR and the Airspy libraries automatically:</p>
      <CodeBlock
        lang="bash"
        code={`# download the .deb for your architecture from the releases page, then:
sudo apt install ./xng-${RELEASE_VERSION}-arm64.deb    # armhf: xng-${RELEASE_VERSION}-armhf.deb, x86: -amd64.deb

xng --version`}
      />

      <h3>macOS</h3>
      <CodeBlock code={`brew install soapysdr airspy airspyhf
tar xzf xng-v${RELEASE_VERSION}-aarch64-apple-darwin.tar.gz    # Intel: x86_64-apple-darwin
./xng-v${RELEASE_VERSION}-aarch64-apple-darwin/xng --version`} />
      <p>
        Homebrew no longer has prebuilt packages for Intel Macs, so there <code>brew install</code> builds
        SoapySDR and some of its dependencies from source, which takes a while the first time.
      </p>
      <p>Install the SoapySDR module for your radio too. Copy the extracted <code>xng</code> binary to a directory on your PATH before following the examples.</p>
      <h3>Linux x86-64 tarball</h3>
      <CodeBlock
        lang="bash"
        code={`tar xzf xng-v${RELEASE_VERSION}-x86_64-unknown-linux-gnu.tar.gz
sudo cp xng-v${RELEASE_VERSION}-x86_64-unknown-linux-gnu/xng /usr/local/bin/
xng --version`}
      />
      <p>
        The tarball ships just the binary, so you supply the runtime libraries yourself —
        <code>libsoapysdr</code> at minimum, plus <code>libairspy</code> / <code>libairspyhf</code>
        if you use the native Airspy backends:
      </p>
      <CodeBlock
        lang="bash"
        code={`# Debian / Ubuntu
sudo apt install libsoapysdr0.8 soapysdr-module-all libairspy0 libairspyhf1`}
      />

      <h3>Windows</h3>
      <p>
        Unzip the <code>x86_64-pc-windows-msvc</code> release. To use a radio, install{' '}
        <a href="https://downloads.myriadrf.org/builds/PothosSDR/" target="_blank" rel="noopener noreferrer">
          PothosSDR
        </a>
        , which provides SoapySDR and its RTL-SDR, Airspy, HackRF and SDRplay modules; an RTL-SDR also needs
        the WinUSB driver (Zadig). Without PothosSDR, <code>xng.exe</code> still decodes IQ recordings.
      </p>
      <p>
        On Windows 11 on ARM, use the native <code>aarch64-pc-windows-msvc</code> zip. It decodes recordings with
        nothing installed. PothosSDR is x64 only, so radios need an ARM64 SoapySDR: <code>SoapySDR.dll</code> on
        PATH and its radio modules in its <code>modules0.8</code> folder or a folder named by{' '}
        <code>SOAPY_SDR_PLUGIN_PATH</code>.
      </p>

      <h3>Desktop app</h3>
      <p>
        <code>xng-desktop</code> (macOS, Windows, Linux) wraps the same decoders in a window: pick a radio or
        an IQ recording, pick a signal, and watch a live map, the message stream, the spectrum and
        per-channel statistics. Decode results match <code>xng listen</code>.
      </p>

      <h2>Docker</h2>
      <p>A multi-arch image (amd64 / arm64 / armv7) is published for every release tag:</p>
      <CodeBlock
        lang="bash"
        code={`docker run --rm ghcr.io/airframesio/xng:latest --version

# pass through a USB SDR and a config
docker run --rm -it --device /dev/bus/usb \\
    -v "$PWD/station.toml:/etc/xng/station.toml" \\
    ghcr.io/airframesio/xng:latest station /etc/xng/station.toml`}
      />
      <p>
        SDRplay radios work in the container since v0.40.0. SDRplay’s API is proprietary, so the image
        does not contain it: read <a href="https://www.sdrplay.com/api/">SDRplay’s license</a>, then add{' '}
        <code>-e XNG_SDRPLAY_LICENSE=accept</code>. The container downloads the API into{' '}
        <code>/var/cache/xng</code>, starts its service and opens RSPs as <code>driver=sdrplay</code>.
        Mount a named volume there (<code>-v xng-state:/var/cache/xng</code>) so it is downloaded once and
        not on every <code>docker run --rm</code>.
      </p>
      <Callout type="note">
        <p>
          Containers need access to your USB SDR — pass <code>--device /dev/bus/usb</code> (or the
          specific device node), and expose any output ports you serve, like <code>-p 8080:8080</code>
          for the web dashboard.
        </p>
      </Callout>

      <h2>Build from source</h2>
      <p>You need a Rust toolchain, cmake, and the SoapySDR development headers.</p>
      <CodeBlock
        lang="bash"
        code={`# Debian / Ubuntu build deps
sudo apt install cmake libsoapysdr-dev soapysdr-module-all

# macOS build deps
brew install cmake soapysdr

git clone https://github.com/airframesio/xng
cd xng
cargo build --release          # binary at ./target/release/xng
cargo test --workspace         # runs the vendored off-air capture tests`}
      />

      <h3>Native Airspy backends</h3>
      <p>
        By default Airspy radios go through the SoapySDR shim. For a lower-overhead path, compile in
        the native <code>libairspy</code> / <code>libairspyhf</code> backends:
      </p>
      <CodeBlock
        lang="bash"
        code={`sudo apt install libairspy-dev libairspyhf-dev   # or: brew install airspy airspyhf
cargo build --release --features airspy,airspyhf`}
      />

      <h3>No hardware?</h3>
      <p>You can build without any SDR libraries at all and still decode recorded IQ files:</p>
      <CodeBlock lang="bash" code={`cargo build --no-default-features`} />

      <Callout type="warn">
        <p>
          There is no <code>cargo install</code> from crates.io, and no Homebrew/AUR package yet.
          The supported install paths are: release tarball or zip, <code>.deb</code>, the desktop app,
          the Docker image, or <code>cargo build</code>.
        </p>
      </Callout>

      <h2>Next step</h2>
      <p>
        With <code>xng --version</code> working, head to the{' '}
        <Link href="/docs/quickstart">Quickstart</Link> to find some signals and watch them decode,
        then add <code>--http</code> to open the <Link href="/docs/web-ui">web dashboard</Link>.
      </p>
    </DocsLayout>
  );
}
