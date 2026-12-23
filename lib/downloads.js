// Every download xng publishes, per operating system and architecture.
// File names follow the release workflow (airframesio/xng
// .github/workflows/release.yml and desktop.yml); links point at the
// RELEASE_VERSION assets, which exist even while XNG_VERSION is releasing.
//
// An entry may carry a `note`, shown above its files. `pending: true` with a
// `note` and a `link` (and no `files`) marks a platform without a prebuilt
// build; every platform has one since v0.45.0 (airframesio/xng#479).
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
    summary: 'Tarballs and desktop apps for Apple Silicon and Intel Macs.',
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
        note: 'Homebrew no longer has prebuilt packages for Intel Macs, so brew install builds SoapySDR from source there, which takes a while.',
        files: [cli('x86_64-apple-darwin', 'tar.gz'), app('x86_64-apple-darwin', 'dmg', 'Desktop app (.dmg)')],
      },
    ],
  },
  {
    os: 'Windows',
    summary: 'Zips and desktop installers for x86_64 and native Windows on ARM.',
    blurb: 'Unzip and run. Recordings decode with nothing else installed.',
    arches: [
      {
        arch: 'x86_64',
        detail: 'Intel and AMD PCs',
        note: 'For radios, install PothosSDR: SoapySDR with its RTL-SDR, Airspy, HackRF and SDRplay modules.',
        files: [cli('x86_64-pc-windows-msvc', 'zip'), app('x86_64-pc-windows-msvc', 'exe', 'Desktop app installer (.exe)')],
      },
      {
        arch: 'ARM64',
        detail: 'Windows 11 on ARM (Snapdragon)',
        note: 'Native ARM64. Radios need an ARM64 SoapySDR and its modules: PothosSDR is x64 only.',
        files: [cli('aarch64-pc-windows-msvc', 'zip'), app('aarch64-pc-windows-msvc', 'exe', 'Desktop app installer (.exe)')],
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
