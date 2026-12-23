import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';

export default function Recipes() {
  return (
    <DocsLayout
      slug="recipes"
      title="Recipes"
      lede="Copy-paste starting points for the most common setups. Swap in your own station ID, device serials, and receiver position."
    >
      <Callout type="tip">
        <p>
          Don’t know which frequencies are active near you? Run <code>xng scan</code> first (see the{' '}
          <Link href="/docs/quickstart">Quickstart</Link>) — it prints a session block you can paste
          straight into a <Link href="/docs/configuration">station file</Link>.
        </p>
      </Callout>

      <h2>Two ACARS channels → Airframes</h2>
      <p>The headline recipe: capture two channels from one RTL-SDR, decode the full application layer, feed the network.</p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr -r 2400000 -c 131.500M \\
    --channels 131.550,131.725 \\
    --feed-airframes --station-id XX-KSEA-ACARS1`} />

      <h2>VDL2, four channels including the worldwide CSC</h2>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode vdl2 -r 2400000 -c 136.800M \\
    --channels 136.650,136.800,136.925,136.975`} />

      <h2>HFDL on an Airspy HF+ Discovery</h2>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=airspyhf --mode hfdl -r 768000 -c 10060.000k \\
    --channels 10027k,10060k,10063k,10081k,10084k,10087k`} />

      <h2>In place of dumphfdl, for HFDL Observer</h2>
      <p>
        Use <Link href="/docs/hfdl-observer">Observer’s UDP listener</Link> to send dumphfdl-format JSON to{' '}
        <a href="https://codeberg.org/hfdl-observer/hfdlobserver">HFDL Observer</a>, acars_router and
        acarshub. This example needs live CS16 IQ on standard input.
      </p>
      <CodeBlock lang="bash" code={`xng decode - --format cs16 --sample-rate 24000 --center-freq 11385.5k --mode hfdl \\
    --channels 11384k,11387k --station-id XX-ABCD-HFDL \\
    --hfdl-output decoded:json:udp:address=127.0.0.1,port=5542`} />
      <p>
        <code>--hfdl-output</code> takes the same value as dumphfdl’s <code>--output</code>, including{' '}
        <code>decoded:text:…</code> and file targets with <code>rotate=daily</code>. The matching options
        are under HFDL flags in the <Link href="/docs/cli">CLI reference</Link>.
      </p>

      <h2>Wideband Iridium on an Airspy R2</h2>
      <p>The wideband burst hunter wants threads — give it cores.</p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=airspy --mode iridium -r 10000000 -c 1622.000M \\
    --channels 1622.000 --decode-threads 8`} />

      <h2>Find your receiver from Iridium ring alerts</h2>
      <p>
        No GPS? With <code>--iridium-satmap</code>, xng fits your location from the Doppler shift of
        ring alerts against SGP4 satellite positions. The first fix usually lands within 30 minutes
        and is marked settled once it uses two or more satellites and two fits in a row agree within
        20 km. It shows on the dashboard map and goes out as a <code>receiver-position</code> message.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=airspy --mode iridium -r 10000000 -c 1622.000M \\
    --channels 1622.000 --iridium-satmap --http 0.0.0.0:8080`} />

      <h2>ACARS positions on SBS</h2>
      <p>
        ADS-C reports and free-text position reports over VDL2, HFDL, Aero or Iridium go out on the
        SBS stream when the aircraft's ICAO address is known: from the ADS-C airframe ID, or by
        looking the registration up in <code>--aircraft-db</code>. They stay off Beast, which is for
        Mode S only.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=airspyhf --mode hfdl -r 768000 -c 10060.000k \\
    --channels 10027k,10060k,10063k,10081k --aircraft-db aircraft.csv --sbs 0.0.0.0:30003`} />

      <h2>Drones on a map</h2>
      <p>
        Remote ID needs no SDR: a Wi-Fi adapter in monitor mode (Linux) or a Bluetooth sniffer is enough.
        DJI DroneID, analog FPV video and link detection need a radio that samples 10 to 20 MS/s at 2.4 or
        5.8 GHz. Control links on 868 and 915 MHz and FPV video on 1.2 and 1.3 GHz are also covered, with a radio that tunes there. Everything lands in the dashboard’s Drones tab; drones that report a position are on the
        map with their operator.
      </p>
      <CodeBlock lang="bash" code={`# Remote ID and DJI DroneID from a Wi-Fi adapter already in monitor mode
sudo xng wifi --iface wlan1 --http 0.0.0.0:8080

# Remote ID over Bluetooth 5 long range, from an nRF Sniffer.
# Replace NRF_IFACE with the sniffer's name or number from: tshark -D
xng ble-sniff --http 0.0.0.0:8080 -- tshark -i NRF_IFACE -w -

# DJI DroneID (OcuSync) from an SDR
xng listen --mode dji-droneid -r 15360000 -c 2429.5M --channels 2429.5 --http 0.0.0.0:8080

# Find analog FPV video on 5.8 GHz, sweeping bands A, B, E, F and R
xng listen --sdr driver=hackrf -m fpv -r 20000000 -c 5800M --fpv-scan 5g8 --http 0.0.0.0:8080

# Encrypted control and video links (OcuSync, ExpressLRS, ...), named by family.
# The same pass hands Wi-Fi and Bluetooth bursts to the Remote ID decoders.
xng listen --sdr driver=hackrf -m drone-link -r 20000000 -c 2437M --channels 2437 --http 0.0.0.0:8080`} />
      <p>
        Since v0.37.0 a <code>drone-link</code> session also starts a Wi-Fi beacon receiver on any Wi-Fi
        channel that lies wholly inside the capture, and a Bluetooth advertising receiver on 2402, 2426 and
        2480 MHz, so Remote ID and drones named by maker come out of the one pass. A 20 MS/s capture has
        to be centred on the Wi-Fi channel (2437 MHz is channel 6); a wider one covers every channel that
        fits. Drone detections stay on your station unless you add <code>--airframes-drones</code> to a
        session that feeds Airframes.
      </p>
      <p>
        To watch an analog video feed, run <code>-m analog-video</code> centred on its carrier and open{' '}
        <code>/video</code> on the dashboard. See <Link href="/docs/compare#rid-wifi">How xng compares</Link>{' '}
        for what each of these has and has not been tested on.
      </p>

      <h2>Rail: PTC on 220 MHz</h2>
      <p>
        New in v0.37.0: <code>--mode itc</code> reads the Interoperable Train Control radio network that
        carries Positive Train Control in North America. One RTL-SDR holds the common channel
        (220.1375 MHz, where bases beacon) and the six nationwide wayside channels. Wayside units repeat
        their switch and signal status every few seconds; bases, wayside units and remotes show on the
        dashboard’s rail tab. <code>xng scan</code> will check these channels for you.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode itc -r 2400000 -c 220.45M \\
    --channels 220.1125,220.1375,220.4125,220.4375,220.7125,220.7375,220.7625 --http 0.0.0.0:8080`} />
      <p>
        It has been checked on two real recordings, not yet on a live radio. See{' '}
        <Link href="/docs/compare#itc">How xng compares</Link> for what is and is not proven.
      </p>

      <h2>Meshtastic and MeshCore nodes on a map</h2>
      <p>
        Meshtastic LongFast in the US sits at 906.875 MHz, MeshCore's US settings at 910.525 MHz.
        Open the dashboard's Mesh tab for the node list (name, hardware, battery, SNR, hops, last
        text) and the Mesh nodes map layer. Mesh traffic is not fed to Airframes.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode meshtastic -r 1000000 -c 906.875M \\
    --channels 906.875 --http 0.0.0.0:8080

xng listen --sdr driver=rtlsdr --mode meshcore -r 1000000 -c 910.525M \\
    --channels 910.525 --http 0.0.0.0:8080`} />

      <h2>Check a VOR or an ILS from the ground</h2>
      <p>
        Each channel reports its radial (VOR) or course reading in DDM (localizer, glideslope)
        every 10 seconds, with the ident and the station status: <code>no_ident</code> after a
        minute of carrier with no keying, <code>test</code> when it keys TST. A glideslope sends
        no ident (its localizer carries the ILS ident), so it never reports <code>no_ident</code>.{' '}
        <code>--mode ils</code>{' '}
        picks localizer or glideslope from the frequency. VOR and ILS are horizontally polarized,
        so a horizontal dipole does much better than a vertical airband antenna.
      </p>
      <CodeBlock lang="bash" code={`# two VORs in one capture (a sample rate that is a multiple of 48 kHz and that the SDR supports)
xng listen --sdr driver=rtlsdr --mode vor -r 960000 -c 113.000M \\
    --channels 113.050,112.950 --http 0.0.0.0:8080

# a localizer and the glideslope paired with it
xng listen --sdr driver=rtlsdr --mode ils -r 960000 -c 110.200M --channels 110.100
xng listen --sdr driver=rtlsdr --mode ils -r 240000 -c 334.350M --channels 334.400`} />

      <h2>AIS, both channels from one capture</h2>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode ais -r 2400000 -c 162.000M \\
    --channels 161.975,162.025 --nmea-tcp 0.0.0.0:10110`} />

      <h2>ADS-B with a live map, feeding the community</h2>
      <p>
        Native 2.4 MS/s on a plain RTL-SDR, with your own tar1090-style dashboard plus Beast and SBS
        streams for other tools.
      </p>
      <CodeBlock lang="bash" code={`xng listen --sdr driver=rtlsdr --mode adsb -r 2400000 -c 1090.000M \\
    --channels 1090 --receiver-pos 47.62,-122.35 \\
    --http 0.0.0.0:8080 --beast 0.0.0.0:30005 --sbs 0.0.0.0:30003`} />
      <Callout type="tip">
        <p>
          That <code>--beast</code> stream is what community ADS-B aggregators ingest — point a Beast
          feeder at <a href="https://airplanes.live" target="_blank" rel="noopener noreferrer">Airplanes.Live</a>{' '}
          or <a href="https://plane.watch" target="_blank" rel="noopener noreferrer">Plane.Watch</a> to
          contribute your coverage while xng keeps feeding ACARS, VDL2, and the rest to Airframes.
          To compare every ADS-B network and see how to feed each one, visit{' '}
          <a href="https://adsb.world/" target="_blank" rel="noopener">ADSB.world</a>.
        </p>
      </Callout>

      <h2>Airband: tower and ground with a scanner, fed to the ATC network</h2>
      <CodeBlock lang="bash" code={`xng atc login   # once
xng listen --sdr driver=rtlsdr --mode airband -r 2400000 -c 121.15 \\
    --channels 120.5,120.9,121.8 \\
    --labels "120.5=SFO Tower,120.9=SFO Ground West,121.8=SFO Ground" \\
    --scan --scan-priority 120.5 --record-dir ~/airband --record-format ogg \\
    --http 0.0.0.0:8080 --receiver-pos 37.62,-122.38 --atc-feed`} />
      <p>Open <code>http://localhost:8080/airband</code> to listen. More in <Link href="/docs/airband">Airband voice &amp; ATC</Link>.</p>

      <h2>Replay a recording — no hardware</h2>
      <CodeBlock lang="bash" code={`xng iq-info capture.cf32 -r 2400000 -c 131500000
xng decode capture.cf32 -r 2400000 -c 131.500M --channels 131.550,131.425 --json`} />

      <h2>Wrap an existing decoder onto the xng bus</h2>
      <p>Use the existing decoder as the only radio reader. Normalize its JSON into a local file. See <Link href="/docs/migrate">Switch decoders</Link> for output limits.</p>
      <CodeBlock lang="bash" code={`dumpvdl2 --rtlsdr 0 --output decoded:json:file:path=- 136975000 \\
    | xng extern --format dumpvdl2 --jsonl received.jsonl`} />

      <h2>A whole station, one process</h2>
      <p>
        Once you run more than one mode, move to a <Link href="/docs/configuration">station file</Link> and
        let <code>xng station</code> manage every SDR, mode, and output together:
      </p>
      <CodeBlock lang="bash" code={`xng station station.toml
xng status`} />

      <Callout type="note">
        <p>
          Feeding multiple modes? Give each its own suffixed station ID with the per-mode
          <code> [outputs.airframes]</code> block, so your ACARS, VDL2, and HFDL contributions show up
          separately on the network.
        </p>
      </Callout>
    </DocsLayout>
  );
}
