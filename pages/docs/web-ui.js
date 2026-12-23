import Link from 'next/link';
import DocsLayout from '../../components/DocsLayout';
import CodeBlock from '../../components/CodeBlock';
import Callout from '../../components/Callout';
import { WEBUI_API, WEBUI_PAGES, WEBUI_SHOTS } from '../../lib/webui';

function Shot({ shot }) {
  return (
    <figure className="webui-shot" id={shot.id}>
      <a href={shot.src} target="_blank" rel="noopener noreferrer">
        <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" />
      </a>
      <figcaption className="mono">{shot.caption}</figcaption>
    </figure>
  );
}

const shot = (id) => WEBUI_SHOTS.find((s) => s.id === id);

export default function WebUi() {
  const tour = WEBUI_SHOTS.filter((s) => s.section === 'tour');
  const pages = WEBUI_SHOTS.filter((s) => s.section === 'pages');
  const phone = shot('phone');

  return (
    <DocsLayout
      slug="web-ui"
      title="Web dashboard"
      lede="Every xng command can serve a live web page: a map of everything it decodes, the message log, the health of each radio, airband audio and radiosondes. Turn it on with one flag and open it from any browser on your network."
    >
      <h2>Turn it on</h2>
      <p>
        Add <code>--http</code> with an address and port to <code>listen</code>, <code>decode</code>,{' '}
        <code>extern</code>, <code>wifi</code> or <code>ble-sniff</code>, then open that port in a
        browser. The page is built into the xng binary, so there is nothing else to install.
      </p>
      <CodeBlock
        lang="bash"
        code={`# ADS-B from an RTL-SDR, with the dashboard on port 8080
xng listen --sdr driver=rtlsdr --mode adsb -r 2400000 -c 1090M --channels 1090 \\
    --receiver-pos 47.62,-122.35 --http 0.0.0.0:8080

# then open http://localhost:8080 (or http://<this computer's address>:8080)`}
      />
      <p>
        A station serves it for every session at once. Set <code>http</code> under{' '}
        <code>[outputs]</code> in the <Link href="/docs/configuration">station file</Link>:
      </p>
      <CodeBlock
        lang="toml"
        title="station.toml"
        code={`[outputs]
http = "0.0.0.0:8080"          # live web dashboard (map + messages)`}
      />
      <Callout type="tip">
        <p>
          <code>0.0.0.0:8080</code> opens the page to every computer and phone on your network.
          Use <code>127.0.0.1:8080</code> to keep it to the computer xng runs on.
        </p>
      </Callout>
      <p>
        <strong>On Airwaves OS</strong> the dashboard is already on. Open port <code>8090</code> of
        the receiver (for example <code>http://airwaves-1a2b3c.local:8090</code>), or use the
        buttons under <em>xng web interface</em> in the xng settings. The{' '}
        <em>Serve xng&apos;s web interface</em> switch there turns it off.
      </p>

      <h2>What is on the page</h2>
      <p>
        The map fills the left of the window and a side panel the right. Both update live as
        messages arrive; nothing needs a refresh.
      </p>
      {tour.map((s) => (
        <Shot key={s.id} shot={s} />
      ))}
      {tour.length > 0 && (
        <p className="webui-note">
          These shots are xng 0.44.0 replaying recorded signals on one station, which is why every
          radio reads <code>file</code>. The map under them is a simplified stand-in; your
          dashboard draws OpenFreeMap&apos;s dark map with cities and roads.
        </p>
      )}
      <div className="deflist">
        <div className="deflist__row"><code>Map</code><p>Aircraft, ships, drones and their pilots, balloons, beacons, FANET gliders and Iridium satellites, each with an icon for its type. Aircraft heard on several modes (ADS-B, UAT, HFDL, ACARS, VDL2) are one icon, merged by ICAO address. Click one to select it and draw its trail.</p></div>
        <div className="deflist__row"><code>Layers</code><p>The control in the top right lists only the layers that matter for what is running: Flights, Ships, Drones, a remote Beast feed, the Iridium satellite and beam layers, and <em>Show All Trails</em>.</p></div>
        <div className="deflist__row"><code>Header</code><p>Station ID, xng version, uptime and counts, a unit picker for altitudes (feet, meters or flight levels), and links to the airband, radiosonde and video pages when those modes run.</p></div>
        <div className="deflist__row"><code>SDR status</code><p>One row per radio: its mode, frequency and channel count, with a dot that is green while messages arrive and turns amber, then red, when the radio goes quiet.</p></div>
        <div className="deflist__row"><code>Tabs</code><p>All, Aircraft, Military, Ships, Beacons, FANET, Drones, Trains, Rail control, Pagers, Mesh, Bluetooth, Navaids, Time and Sats. A tab appears only while something of its type is on the map, and each has its own sortable columns. Rows expand: an aircraft shows each mode that heard it, a pager its message history.</p></div>
        <div className="deflist__row"><code>Message log</code><p>Every decoded message as it arrives, newest first. Click a mode chip to hide that mode, type in the filter box to search, pause the log while you read, and click any message to open its full decode as JSON.</p></div>
      </div>

      <h2>Pages for each mode</h2>
      <p>The same port serves a page for voice, balloons and video. Its link shows in the header while that mode runs.</p>
      <div className="deflist">
        {WEBUI_PAGES.map(([path, desc]) => (
          <div className="deflist__row" key={path}><code>{path}</code><p>{desc}</p></div>
        ))}
      </div>
      {pages.map((s) => (
        <Shot key={s.id} shot={s} />
      ))}
      <p>
        More on the airband page in <Link href="/docs/airband">Airband voice &amp; ATC</Link>.
      </p>

      {phone && (
        <>
          <h2>On a phone</h2>
          <p>
            The airband and radiosonde pages are laid out for phones too, so you can listen in or
            chase a balloon from wherever you are on your network.
          </p>
          <Shot shot={phone} />
        </>
      )}

      <h2>Configuration</h2>
      <p>These flags (or station file keys) change what the dashboard shows.</p>
      <div className="deflist">
        <div className="deflist__row"><code>--http ADDR:PORT</code><p>Serve the dashboard. Station file: <code>http</code> under <code>[outputs]</code>.</p></div>
        <div className="deflist__row"><code>--receiver-pos LAT,LON</code><p>Pins your receiver on the map and in <code>/data/receiver.json</code>, and lets ADS-B decode surface positions. Station file: <code>receiver-pos = &quot;47.62,-122.35&quot;</code> in a session. Leave it out if you share screenshots and would rather not show where you live.</p></div>
        <div className="deflist__row"><code>--aircraft-db FILE</code><p>A tar1090 / Mictronics CSV (<code>icao;reg;type</code>) that adds registrations and aircraft types to the table. Station file: <code>aircraft-db</code> under <code>[outputs]</code>.</p></div>
        <div className="deflist__row"><code>--beast-in HOST:PORT</code><p>Shows another receiver&apos;s Beast feed (readsb or dump1090 on a Pi) on the map behind a <em>Remote (Beast)</em> layer. It is for viewing only: those aircraft never reach an output or a feed.</p></div>
        <div className="deflist__row"><code>--iridium-satmap [TLE]</code><p>Names the Iridium satellite behind each ring alert and draws satellites and their beams. TLEs come from CelesTrak, or from a local file.</p></div>
        <div className="deflist__row"><code>[outputs.map] style</code><p>The basemap style: <code>dark</code> (default), <code>positron</code>, <code>bright</code>, <code>liberty</code> or <code>fiord</code>, from <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> (OpenStreetMap data, no API key).</p></div>
        <div className="deflist__row"><code>[outputs.map] style-url</code><p>Any MapLibre style instead, such as a self-hosted OpenFreeMap. Takes precedence over <code>style</code>.</p></div>
        <div className="deflist__row"><code>[outputs.map] format</code><p><code>vector</code> (default) or <code>raster</code> for OpenStreetMap raster tiles, which are also used by browsers without WebGL.</p></div>
      </div>
      <CodeBlock
        lang="toml"
        title="station.toml"
        code={`[outputs]
http = "0.0.0.0:8080"
aircraft-db = "/var/lib/xng/aircraft.csv"
beast-in = "pi.local:30005"     # remote Beast feed, dashboard display only

[outputs.map]
style = "positron"              # a light basemap

[[session]]
sdr = "driver=rtlsdr,serial=00000001"
mode = "adsb"
receiver-pos = "47.62,-122.35"`}
      />
      <Callout type="note">
        <p>
          The browser loads the map library and the basemap tiles from the internet; your
          decoded data stays on your network. For a receiver with no internet access, point{' '}
          <code>style-url</code> at a basemap you host yourself.
        </p>
      </Callout>

      <h2>Data API</h2>
      <p>
        Everything on the page comes from JSON endpoints on the same port, so other programs can
        use them too. <code>/data/aircraft.json</code> follows the readsb format, so tar1090,
        graphs1090 and Virtual Radar Server read xng as if it were readsb.
      </p>
      <div className="deflist">
        {WEBUI_API.map(([path, desc]) => (
          <div className="deflist__row" key={path}><code>{path}</code><p>{desc}</p></div>
        ))}
      </div>
      <CodeBlock
        lang="bash"
        code={`curl -s http://localhost:8080/data/aircraft.json | jq '.aircraft | length'
curl -s 'http://localhost:8080/api/state?messages=0' | jq '.alerts'`}
      />

      <h2>Check a station from the terminal</h2>
      <p>
        <code>xng status</code> reads the dashboard port of a running station (default{' '}
        <code>127.0.0.1:8080</code>, or <code>--http host:port</code>) and prints one row per radio:
        mode, tuning, message count and when the last message arrived.
      </p>
      <CodeBlock lang="bash" code={`xng status --http 127.0.0.1:8080`} />

      <h2>Keep it on your network</h2>
      <Callout type="warn">
        <p>
          The dashboard has no login. Anyone who can reach the port sees everything your
          receiver decodes and can steer the airband scanner. Keep it on your own network:
          do not forward the port on your router. To reach it from outside, use a VPN such as
          Tailscale or WireGuard, or a reverse proxy that asks for a password.
        </p>
      </Callout>
    </DocsLayout>
  );
}
