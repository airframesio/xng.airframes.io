// Intentionally a small allowlist, not a shell. Never execute pasted text.
// Only normalized numbers and checked identifiers can enter a command.
export const samples = {
  dumpvdl2: 'dumpvdl2 --rtlsdr 0 --gain 40 --station-id MY-VDL2 --output decoded:json:udp:address=127.0.0.1,port=15555 136650000 136975000',
  acarsdec: 'acarsdec -i MY-ACARS -g 38 --output json:udp:host=127.0.0.1,port=15550 --rtlsdr 0 131.550 131.725',
  dumphfdl: 'dumphfdl --soapysdr driver=airspyhf --sample-rate 768000 --centerfreq 10060 --station-id MY-HFDL --output decoded:json:udp:address=127.0.0.1,port=5542 10027 10060 10087',
  'Observer IQ': 'dumphfdl --iq-file - --sample-format CS16 --sample-rate 24000 --read-buffer-size 9600 --centerfreq 11385.5 --station-id MY-HFDL --output decoded:json:udp:address=127.0.0.1,port=5542 11384 11387',
  vdlm2dec: 'vdlm2dec -i MY-VDL2 -j feed.airframes.io:5555 -g 380 -r 0 136.650 136.975',
  'AIS-catcher': 'AIS-catcher -d 0 -u 127.0.0.1 10110',
  readsb: 'readsb --device-type rtlsdr --device 0 --net --net-bo-port 30005',
  'dump1090-fa': 'dump1090-fa --device-index 0 --net --net-sbs-port 30003',
};

const modes = new Map([
  ['acarsdec', 'acars'], ['dumpvdl2', 'vdl2'], ['vdlm2dec', 'vdl2'], ['dumphfdl', 'hfdl'],
  ['ais-catcher', 'ais'], ['readsb', 'adsb'], ['dump1090', 'adsb'], ['dump1090-fa', 'adsb'],
]);
const hfdlFlags = new Map([
  ['--output-mpdus', 'mpdus'], ['--raw-frames', 'raw-frames'],
  ['--output-corrupted-pdus', 'corrupted-pdus'], ['--milliseconds', 'milliseconds'], ['--utc', 'utc'],
]);

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function tokenize(input) {
  check(input.length <= 4096, 'Use just the decoder command (up to 4096 characters).');
  const line = input.replace(/\\\r?\n/g, ' ').trim();
  check(!/[\r\n]/.test(line), 'Paste one command. Join wrapped lines with a trailing backslash.');
  // Permit quoted single tokens, paths and --flag=value. No expansions, escapes or operators.
  return line.split(/\s+/).map(token => {
    const s = token.replace(/^(--[\w-]+=)?(["'])([^"']+)\2$/, '$1$3');
    check(/^[A-Za-z0-9_.,:/=+-]+$/.test(s), 'Paste just the decoder and its arguments. Remove pipes, redirects, variables and paths with spaces.');
    return s;
  });
}

function number(value, min, max, label) {
  check(/^-?\d+(?:\.\d+)?$/.test(value) && +value >= min && +value <= max, 'Check ' + label + ' (' + min + ' to ' + max + ').');
  return Number(value);
}

function frequency(value, client) {
  const hf = client === 'dumphfdl';
  const match = /^(\d+(?:\.\d+)?)([kmg]?(?:hz)?)$/i.exec(value);
  check(match, 'Check the frequency list. Separate channels with spaces.');
  const unit = match[2].toLowerCase().replace(/^([kmg])hz$/, '$1');
  const scale = unit ? ({ hz: 1, k: 1e3, m: 1e6, g: 1e9 })[unit]
    : hf ? 1e3 : client === 'dumpvdl2' && +match[1] > 1e6 ? 1 : 1e6;
  const hz = Math.round(+match[1] * scale);
  check(hf ? hz >= 2e6 && hz <= 30e6 : hz >= 118e6 && hz <= 138e6,
    hf ? 'Use HF channels in kHz, such as 8927 or 11384.' : 'Use VHF channels in MHz, such as 136.975M, or Hz for dumpvdl2.');
  return hz;
}

function endpoint(proto, host, port) {
  check(/^[a-z0-9][a-z0-9.-]*$/i.test(host) && /^\d{1,5}$/.test(port) && +port > 0 && +port <= 65535,
    'Check the destination hostname and port (1–65535).');
  return proto + '://' + host + ':' + Number(port);
}

export function convert(input, restore = false) {
  const words = tokenize(input);
  const client = words.shift().split('/').pop().toLowerCase();
  const mode = modes.get(client);
  check(mode, 'Start with a decoder shown above. Remove sudo, Docker options and service wrappers.');
  const hf = mode === 'hfdl';
  const dec = client === 'acarsdec' || client === 'vdlm2dec';
  const ais = mode === 'ais';
  const adsb = mode === 'adsb';
  const notes = new Set();
  const outputs = new Set();
  const flags = new Set();
  const channels = new Set(ais ? [161975000, 162025000] : adsb ? [1090000000] : []);
  let radio, station, gain, rate, center, format, ppm, stdin = false, feed = false;
  const setRadio = value => {
    check(!radio && !stdin, 'Use one receiver or IQ stream per conversion.');
    radio = value;
  };
  const rtl = device => {
    check(/^[\w][\w.-]*$/.test(device), 'Check the RTL-SDR serial or device index.');
    if (/^\d{1,2}$/.test(device)) {
      check(+device === 0, 'An index other than 0 could select the wrong radio. Replace the device index with its serial from xng devices.');
      notes.add('An RTL index can change. This selects the first RTL-SDR. With several radios, replace driver=rtlsdr with driver=rtlsdr,serial=YOUR_SERIAL from xng devices.');
      setRadio('driver=rtlsdr');
    } else setRadio('driver=rtlsdr,serial=' + device);
  };
  const destination = (proto, host, port) => {
    const target = endpoint(proto, host, port);
    if (/^feed\.(airframes|acars)\.io$/i.test(host)) {
      const known = {
        acars: ['udp:5550'], vdl2: ['udp:5552', 'tcp:5553', 'udp:5555'],
        hfdl: ['udp:5556', 'tcp:5556'], ais: ['udp:5597'],
      };
      check(known[mode]?.includes(proto + ':' + port), 'Check the Airframes protocol and port for this mode before switching.');
      feed = true;
    } else if (client === 'vdlm2dec') {
      notes.add('Your vdlm2dec destination is omitted. Switch its receiver to dumpvdl2 JSON first, then set a VDL2 target as shown below.');
    } else {
      check(!ais || !outputs.size || outputs.has(target), 'xng accepts one NMEA UDP target. Use a local NMEA relay to keep several listeners.');
      outputs.add(target);
    }
  };

  for (let i = 0; i < words.length; i++) {
    const token = words[i];
    if (!token.startsWith('-')) {
      check(!adsb && !ais, 'Unexpected argument. Use a basic command like the example above.');
      channels.add(frequency(token, client));
      continue;
    }
    const eq = token.startsWith('--') ? token.indexOf('=') : -1;
    const key = eq < 0 ? token : token.slice(0, eq);
    let inline = eq < 0 ? undefined : token.slice(eq + 1);
    const take = () => {
      const v = inline ?? words[++i];
      inline = undefined;
      check(v && !v.startsWith('--'), 'Supply the value for ' + key + '.');
      return v;
    };
    if ((dec && key === '-i') || key === '--station-id' || (ais && key === '-H')) {
      if (key === '-H') {
        check(/^https?:\/\/feed\.airframes\.io:5599\/?$/.test(take()) && take() === 'ID', 'Only the Airframes HTTP output with ID is supported. Recreate other AIS uploads separately.');
        feed = true;
      }
      station = take();
      check(/^[A-Za-z0-9][\w.-]{0,63}$/.test(station), 'Use a station ID made of letters, digits, dots, dashes or underscores.');
      if (key === '-H') {
        while (['INTERVAL', 'RESPONSE'].includes(words[i + 1])) { i++; take(); }
        notes.add('xng manages AIS batching and HTTP responses.');
      }
    } else if ((dec && key === '-r') || key === '--rtlsdr' || (ais && key === '-d') ||
               (adsb && ['--device-index', '--device'].includes(key))) {
      rtl(take());
    } else if (ais && /^-d:\d+$/.test(key)) {
      rtl(key.slice(3));
    } else if (adsb && key === '--device-type') {
      check(take() === 'rtlsdr', 'Use the manual mapping for non-RTL ADS-B receivers.');
    } else if (key === '--soapysdr') {
      const args = take();
      check(/^driver=(rtlsdr|airspyhf|airspy|sdrplay|hackrf)(,serial=[\w.-]+)?$/.test(args),
        'Keep driver and optional serial only. Review gain stages, bias power and offsets separately.');
      setRadio(args);
    } else if (hf && key === '--iq-file') {
      check(take() === '-' && !radio && !stdin, 'For Observer use --iq-file - alone. Use the recordings guide for files.');
      stdin = true;
    } else if (hf && key === '--sample-format') {
      format = take().toLowerCase();
      check(['cs16', 'cf32', 'cu8', 'cs8'].includes(format), 'Use CS16, CF32, CU8 or CS8 IQ.');
    } else if (hf && key === '--sample-rate') {
      rate = number(take(), 12000, 80000000, 'sample rate in Hz');
      check(Number.isInteger(rate), 'Use an integer rate in Hz.');
    } else if (key === '--centerfreq' || (client === 'acarsdec' && key === '-c')) {
      center = frequency(take(), client);
    } else if (key === '--gain' || (dec && key === '-g')) {
      gain = number(take(), -100, 600, 'gain');
    } else if ((client === 'dumpvdl2' && key === '--correction') || (dec && key === '-p') || (hf && key === '--freq-correction')) {
      ppm = number(take(), -500, 500, 'frequency correction in ppm');
    } else if (dec && key === '-j') {
      const pair = take().split(':');
      check(pair.length === 2, 'Use -j host:port.');
      destination('udp', ...pair);
    } else if (ais && key === '-u') {
      destination('udp', take(), take());
    } else if (adsb && ['--net-bo-port', '--net-sbs-port'].includes(key)) {
      const port = take();
      endpoint('tcp', '127.0.0.1', port);
      const proto = key === '--net-bo-port' ? 'beast' : 'sbs';
      check(![...outputs].some(route => route.startsWith(proto + ':')), 'Use one listening port per format. Multiple clients can connect to that port.');
      outputs.add(proto + '://127.0.0.1:' + port);
    } else if (adsb && key === '--net') {
      notes.add('Only explicit Beast and SBS output ports are restored, on this host only. Keep your existing MLAT, network inputs and partner feeders.');
    } else if (key === '--output' && !ais && !adsb) {
      const value = take();
      const match = /^(?:decoded:)?json:(udp|tcp):(?:host|address)=([\w.-]+),port=(\d+)$/.exec(value);
      if (match && (mode !== 'acars' || match[1] === 'udp')) destination(...match.slice(1));
      else notes.add('Recreate this output manually. Only supported JSON network targets are converted. Check files, rotation, text and custom formats.');
    } else if (hf && hfdlFlags.has(key)) {
      flags.add('--hfdl-' + hfdlFlags.get(key));
    } else if (hf && ['--read-buffer-size', '--system-table', '--system-table-save', '--statsd', '--noise-floor-stats-interval'].includes(key)) {
      take();
      if (key !== '--read-buffer-size') notes.add('Review ' + key + ' in the Observer guide. Paths and statistics destinations are left out.');
    } else if (dec && ['-v', '-q', '-J', '-G', '-E', '-U', '-A', '-e'].includes(key)) {
      notes.add('Recheck display settings and filters. The converter leaves out ' + key + '.');
    } else {
      throw new Error('Unsupported option ' + key.split(':')[0] + '. Remove it only after checking what it does. Use the manual guide below for other settings.');
    }
    check(inline === undefined, 'Unexpected value for ' + key + '.');
  }

  if (client === 'dumpvdl2' && !channels.size) {
    channels.add(136975000);
    notes.add('No channels given. Using the dumpvdl2 default, 136.975 MHz.');
  }
  check(channels.size, 'Include your channel frequencies after the decoder options.');
  check(stdin || !format, 'Sample format requires --iq-file - here.');
  check(!stdin || (rate && center && format && gain == null && ppm == null), 'For piped IQ specify sample rate, sample format and center frequency. Set gain and correction upstream.');
  if (!stdin && !radio && (adsb || ais)) rtl('0');
  check(stdin || radio, 'Specify the radio, for example --rtlsdr 0 or --soapysdr driver=airspyhf.');
  if (ppm != null) {
    check(radio.startsWith('driver=rtlsdr'), 'Review correction settings for this driver manually.');
    radio += ',ppm=' + ppm;
  }
  if (gain != null) {
    if (client === 'vdlm2dec' && radio.startsWith('driver=rtlsdr') && gain >= 0 && gain <= 496) {
      gain /= 10;
      notes.add('Converted vdlm2dec RTL gain from tenths of a dB. Verify the units in your build.');
    } else if (gain < 0 || gain > 52 || (client === 'acarsdec' && words.includes('-r')) || !radio.startsWith('driver=rtlsdr')) {
      gain = undefined;
      notes.add('Gain omitted. Check automatic gain, legacy units and device-specific gain stages before setting dB.');
    }
  }
  const freqs = [...channels];
  if (!rate) {
    check(!hf || radio.startsWith('driver=airspyhf'), 'Specify your HFDL sample rate in Hz, as in --sample-rate 768000 for an Airspy HF+.');
    rate = hf ? 768000 : 2400000;
  }
  if (!hf) check(radio.startsWith('driver=rtlsdr'), 'These VHF and ADS-B examples use RTL-SDR rates. Use the radio guide for other hardware.');
  center ??= Math.round((Math.min(...freqs) + Math.max(...freqs)) / 2);
  check(freqs.every(f => Math.abs(center - f) < rate / 2), 'The channels do not fit this capture. Split the list or check the center and sample rate.');
  if (stdin) notes.add('Feed the original IQ stream to stdin. This is a snapshot of the current tuning. Observer still needs its own command builder for automatic retuning.');
  if (client === 'vdlm2dec') notes.add('xng feeds VDL2 as dumpvdl2 JSON. The vdlm2dec port 5555 uses a different format.');
  if (feed && !station) notes.add('Airframes output omitted. Supply your existing station ID first with ' +
    (ais ? 'the ID field in -H http://feed.airframes.io:5599 ID MY-AIS in place of -u.' : dec ? '-i.' : '--station-id.'));
  const fmt = hz => hf ? hz / 1000 + 'k' : hz / 1e6 + 'M';
  const list = freqs.map(fmt);
  const args = [stdin ? 'xng decode - --format ' + format : 'xng listen --sdr ' + radio, '--mode ' + mode,
    '-r ' + rate, '-c ' + fmt(center), '--channels ' + list.join(',')];
  if (gain != null) args.push('--gain ' + gain);
  if (station) args.push('--station-id ' + station);
  args.push(...flags);
  const routes = [...outputs];
  if (adsb) check(new Set(routes.map(route => route.split('://')[1])).size === routes.length,
    'Beast and SBS need different listening ports.');
  const useFeed = feed && !!station;
  if (useFeed) notes.add('The Airframes destination uses xng’s default gateway unless a VDL2 targets list is generated. Confirm the station ID and avoid sending twice.');
  if (hf && !stdin) notes.add('Check that your receiver supports the sample rate and HF band. Add the converter offset manually if needed.');
  const hasTargets = routes.length > 0 || useFeed;
  // Generic --udp is not a dumpvdl2 serializer. Use an explicit station route instead.
  const vdlRoutes = mode === 'vdl2' && routes.length > 0;
  if (vdlRoutes && !station) notes.add('Add --station-id to generate a dumpvdl2 route. The local test has no destinations.');
  if (restore && vdlRoutes && station) {
    if (useFeed) routes.push('udp://feed.airframes.io:5552');
    const toml = [
      'station-id = ' + JSON.stringify(station), '', '[outputs.airframes]', 'enabled = true', 'transport = "ports"',
      '', '[outputs.airframes.vdl2]', 'targets = ' + JSON.stringify(routes), '', '[[session]]',
      'sdr = ' + JSON.stringify(radio), 'mode = "vdl2"', 'sample-rate = ' + rate,
      'center = ' + JSON.stringify(fmt(center)), 'channels = ' + JSON.stringify(list),
    ];
    if (gain != null) toml.push('gain = ' + gain);
    notes.add('Save as station.toml and run xng station station.toml. The targets list replaces the default VDL2 destination. Check every address.');
    if (!useFeed) notes.add('On signed-in receivers, set XNG_STATION_SYNC=off for this test to skip account and station name synchronization.');
    return { code: toml.join('\n'), lang: 'toml', notes: [...notes], hasTargets };
  }
  if (restore) {
    if (useFeed) args.push('--feed-airframes');
    for (const route of routes) {
      const [proto, address] = route.split('://');
      if (hf) args.push('--hfdl-output ' + route);
      else if (adsb) args.push('--' + proto + ' ' + address);
      else if (!vdlRoutes) args.push((ais ? '--nmea-udp ' : '--udp ') + address);
    }
  }
  return { code: args.join(' '), lang: 'bash', notes: [...notes], hasTargets: hasTargets && (!vdlRoutes || !!station) };
}
