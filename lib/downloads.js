// Every download xng publishes, per operating system and architecture.
// File names follow the release workflow (airframesio/xng
// .github/workflows/release.yml and desktop.yml); links point at the
// RELEASE_VERSION assets, which exist even while XNG_VERSION is releasing.
//
// macOS Intel and Windows on ARM have no prebuilt files in v0.44.0;
// airframesio/xng#479 adds them to the release workflow. Once a release
// ships them, drop `pending`, `note` and `link` from those two entries and
// give them their `files` (names in the comments below).
import { RELEASE_VERSION } from './modes';

export const GITHUB = 'https://github.com/airframesio/xng';
export const RELEASES_URL = `${GITHUB}/releases/latest`;
export const RELEASE_TAG_URL = `${GITHUB}/releases/tag/v${RELEASE_VERSION}`;
const asset = (name) => `${GITHUB}/releases/download/v${RELEASE_VERSION}/${name}`;
const v = RELEASE_VERSION;

const cli = (target, ext) => ({ kind: 'cli', label: `Command line (${ext})`, name: `xng-v${v}-${target}.${ext}` });
const deb = (arch) => ({ kind: 'deb', label: '.deb package', name: `xng-${v}-${arch}.deb` });
const app = (target, ext, label) => ({ kind: 'app', label, name: `xng-desktop-${v}-${target}.${ext}` });

export const PLATFORMS = [
  {
    os: 'Linux',
    summary: '.deb packages and tarballs; the .deb installs the radio libraries. Runs on a Raspberry Pi 2 or newer.',
    blurb: 'Ubuntu 22.04 or newer, Debian 12 or newer and Raspberry Pi OS Bookworm (glibc 2.35+). The .deb installs the radio libraries for you.',
    arches: [
      {
        arch: 'x86_64',
        detail: 'Intel and AMD PCs and servers',
        files: [deb('amd64'), cli('x86_64-unknown-linux-gnu', 'tar.gz'), app('x86_64-unknown-linux-gnu', 'deb', 'Desktop app (.deb)')],
      },
      {
        arch: 'ARM64',
        detail: 'Raspberry Pi 3, 4 and 5 on 64-bit Pi OS, ARM servers',
        files: [deb('arm64'), cli('aarch64-unknown-linux-gnu', 'tar.gz'), app('aarch64-unknown-linux-gnu', 'deb', 'Desktop app (.deb)')],
      },
      {
        arch: 'ARMv7',
        detail: '32-bit Raspberry Pi OS on a Pi 2 or newer',
        files: [deb('armhf'), cli('armv7-unknown-linux-gnueabihf', 'tar.gz')],
      },
    ],
  },
  {
    os: 'macOS',
    summary: 'Apple Silicon tarball and desktop app. Intel Macs build from source until a prebuilt Intel build ships.',
    blurb: 'Install the radio libraries first: brew install soapysdr airspy airspyhf.',
    arches: [
      {
        arch: 'Apple Silicon',
        detail: 'M1 and later',
        files: [cli('aarch64-apple-darwin', 'tar.gz'), app('aarch64-apple-darwin', 'dmg', 'Desktop app (.dmg)')],
      },
      {
        arch: 'Intel',
        detail: 'Intel Macs',
        pending: true,
        // Once released: cli('x86_64-apple-darwin', 'tar.gz'), app('x86_64-apple-darwin', 'dmg', 'Desktop app (.dmg)')
        note: 'No prebuilt Intel build yet. Build it from source with one cargo command.',
        link: { href: '/docs/install#build-from-source', label: 'Build from source' },
      },
    ],
  },
  {
    os: 'Windows',
    summary: 'x86_64 zip and desktop installer. Windows 11 on ARM runs them under its x64 emulation.',
    blurb: 'Unzip and run. For radios, install PothosSDR; recordings decode without it.',
    arches: [
      {
        arch: 'x86_64',
        detail: 'Intel and AMD PCs',
        files: [cli('x86_64-pc-windows-msvc', 'zip'), app('x86_64-pc-windows-msvc', 'exe', 'Desktop app installer (.exe)')],
      },
      {
        arch: 'ARM64',
        detail: 'Windows 11 on ARM (Snapdragon)',
        pending: true,
        // Once released: cli('aarch64-pc-windows-msvc', 'zip'), app('aarch64-pc-windows-msvc', 'exe', 'Desktop app installer (.exe)')
        note: 'No native ARM64 build yet. Windows 11 on ARM runs the x86_64 zip and installer under its built-in x64 emulation.',
        link: { href: asset(`xng-v${v}-x86_64-pc-windows-msvc.zip`), label: 'x86_64 zip' },
      },
    ],
  },
];

export const DOCKER = {
  image: 'ghcr.io/airframesio/xng',
  arches: 'amd64 · arm64 · armv7',
  href: `${GITHUB}/pkgs/container/xng`,
};

export const assetUrl = asset;

// Short platform summary for cards: "x86_64 · ARM64 · ARMv7".
export const archSummary = (p) => p.arches.map((a) => a.arch).join(' · ');
