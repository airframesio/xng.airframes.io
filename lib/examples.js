// Local-only first runs, shared by the homepage and the examples guide.
export const examples = [
  {
    id: 'test', label: 'No radio', title: 'Test xng without an antenna',
    before: 'Run the built-in test on any supported computer. You can leave your current decoder running.',
    code: 'xng selftest',
    after: 'Look for three sample messages and “selftest passed”. That checks the software. Run xng devices next to check the radio driver.',
  },
  {
    id: 'acars', label: 'ACARS', title: 'Save aircraft messages to a file',
    before: 'Use one RTL-SDR with a VHF antenna. Start in a writable folder. Try 131.550 MHz in North America or 131.725 MHz in Europe.',
    code: 'xng listen --sdr driver=rtlsdr --mode acars -r 2400000 -c 131.5M --channels 131.550M,131.725M --jsonl acars.jsonl',
    after: 'Each decoded message adds a line to acars.jsonl. Press Ctrl-C and open it in a text editor. If it stays empty, use the scan below to find active channels.',
  },
  {
    id: 'vdl2', label: 'VDL2', title: 'Watch VDL2 in a browser',
    before: 'Try the common signaling channel with a VHF antenna and a free RTL-SDR. Run the command on the computer where you will open the page.',
    code: 'xng listen --sdr driver=rtlsdr --mode vdl2 -r 2400000 -c 136.8M --channels 136.975M --http 127.0.0.1:8080',
    after: 'Open http://127.0.0.1:8080 and look for recent messages. Some frames have no position, so a quiet map alone tells you little. If the port is busy, change 8080 in both places.',
  },
  {
    id: 'ais', label: 'AIS', title: 'Show ships in OpenCPN',
    before: 'Use a marine VHF antenna near navigable water. In OpenCPN, set up a network input using TCP, address 127.0.0.1 and port 10110 on this computer.',
    code: 'xng listen --sdr driver=rtlsdr --mode ais -r 2400000 -c 162M --channels 161.975M,162.025M --nmea-tcp 127.0.0.1:10110',
    after: 'Look for !AIVDM sentences in the NMEA log, then vessel targets. If xng shows messages but the chart stays empty, check the TCP connection and port.',
  },
  {
    id: 'hfdl', label: 'HFDL', title: 'Send HF traffic to Observer',
    before: 'Use an Airspy HF+ and an HF antenna. Set Observer to listen on UDP 127.0.0.1 port 5542 on this machine, or change the destination to match your listener.',
    code: 'xng listen --sdr driver=airspyhf --mode hfdl -r 768000 -c 10060k --channels 10027k,10060k,10087k --hfdl-output udp://127.0.0.1:5542',
    after: 'Compare a new packet’s frequency and time with the Observer heat map. If both are quiet, try another active HF band. Propagation changes through the day.',
  },
  {
    id: 'adsb', label: 'ADS-B', title: 'Keep an existing Beast client',
    before: 'Use a dedicated 1090 MHz receiver. Stop the old decoder first so it releases both the RTL-SDR and port 30005.',
    code: 'xng listen --sdr driver=rtlsdr --mode adsb -r 2400000 -c 1090M --channels 1090M --beast 127.0.0.1:30005',
    after: 'Connect your local partner feeder to 127.0.0.1 port 30005. Verify its message counter and MLAT separately. Airframes does not take ADS-B or UAT directly.',
  },
];
