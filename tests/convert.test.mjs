import assert from 'node:assert/strict';
import test from 'node:test';
import { convert, samples } from '../lib/convert.mjs';

for (const [name, sample] of Object.entries(samples)) {
  test(name + ' starts local and only restores destinations on request', () => {
    const { code, hasTargets } = convert(sample);
    assert.match(code, /^xng (listen --sdr|decode - --format)/);
    assert.doesNotMatch(code, /--(udp|hfdl-output|feed-airframes|nmea|beast|sbs)|:\/\//);
    assert.equal(hasTargets, true);
    assert.notEqual(convert(sample, true).code, code);
  });
}

test('dumpvdl2 handles Hz, mixed explicit units, serials, correction and multiple targets', () => {
  const cmd = '/usr/bin/dumpvdl2 --rtlsdr=00000002 --station-id SITE --correction 2 --gain 37.2 \\\n  --output "decoded:json:tcp:address=hub,port=15555" --output decoded:json:udp:address=feed.airframes.io,port=5552 136650000 136.8M 136975k';
  const { lang, code } = convert(cmd, true);
  assert.equal(lang, 'toml');
  assert.match(code, /targets = \["tcp:\/\/hub:15555","udp:\/\/feed.airframes.io:5552"\]/);
  assert.match(code, /serial=00000002,ppm=2/);
  assert.match(code, /channels = \["136.65M","136.8M","136.975M"\]/);
  assert.match(code, /gain = 37.2/);
  assert.doesNotMatch(code, /--udp/);
});

test('no implicit public target when only local router configured', () => {
  const { code } = convert(samples.dumpvdl2, true);
  assert.match(convert(samples.dumpvdl2, true).notes.join(' '), /XNG_STATION_SYNC=off/);
  assert.match(code, /transport = "ports"/);
  assert.doesNotMatch(code, /feed\.airframes|--feed-airframes/);
  assert.match(convert('dumpvdl2 --rtlsdr 0').code, /--channels 136.975M/);
});

test('missing station id never produces an anonymous public feed', () => {
  const res = convert('acarsdec -j feed.airframes.io:5550 -r 0 131.550', true);
  assert.equal(res.hasTargets, false);
  assert.match(res.notes.join(' '), /station ID/);
  assert.doesNotMatch(res.code, /--feed-airframes/);
});

test('legacy gains and vdlm2dec JSON are never forwarded verbatim', () => {
  assert.doesNotMatch(convert('acarsdec -g 400 -r 0 131.55').code, /--gain/);
  assert.match(convert(samples.vdlm2dec, true).code, /--gain 38 .*--feed-airframes/);
  assert.doesNotMatch(convert(samples.vdlm2dec.replace('feed.airframes.io', 'hub'), true).code, /--udp|5555|feed-airframes/);
  assert.match(convert('acarsdec -j 127.0.0.1:15550 -r ABC1 131.55', true).code, /serial=ABC1 .*--udp 127.0.0.1:15550/);
});

test('piped HFDL preserves kHz, fractional center, flags and several listeners', () => {
  const cmd = samples['Observer IQ'] + ' --output decoded:json:tcp:address=hub,port=7777 --output-mpdus --output decoded:json:file:path=/tmp/log,rotate=daily';
  const {code,notes} = convert(cmd, true);
  assert.match(code, /^xng decode - --format cs16 --mode hfdl -r 24000 -c 11385.5k --channels 11384k,11387k/);
  assert.match(code, /--hfdl-mpdus --hfdl-output udp:\/\/127.0.0.1:5542 --hfdl-output tcp:\/\/hub:7777/);
  assert.doesNotMatch(code, /\/tmp/);
  assert.match(notes.join(' '), /manually/);
});

test('Airframes AIS HTTP and ADS-B local-only outputs', () => {
  const cmd = 'AIS-catcher -d 0 -H http://feed.airframes.io:5599 ID SEA-AIS INTERVAL 10 RESPONSE off';
  assert.match(convert(cmd, true).code, /--station-id SEA-AIS --feed-airframes/);
  assert.match(convert(samples.readsb, true).code, /--beast 127.0.0.1:30005/);
  assert.match(convert(samples['dump1090-fa'], true).code, /--sbs 127.0.0.1:30003/);
});

test('reject unknown syntax, out-of-band tuning and command chaining', () => {
  for (const bad of [
    '', 'sudo dumpvdl2 --rtlsdr 0', 'acarsdec -r 0 --unknown 131.55',
    'acarsdec -r 0 131.55; echo', 'acarsdec -r 0 $(date)', 'acarsdec -r 0 130.0 136.8',
    'dumpvdl2 --rtlsdr 0 | cat', 'dumpvdl2 --rtlsdr 0\nacarsdec -r 0 131.55',
    'dumpvdl2 --rtlsdr 0 --station-id "-flag"', 'dumphfdl --iq-file - 8927',
    'dumphfdl --soapysdr driver=airspyhf --centerfreq 8000 11384',
    'dumphfdl --soapysdr driver=airspyhf,bias=1 11384',
    'AIS-catcher -u localhost 99999', 'dump1090 --net-bo-port 0',
    'dumpvdl2 --rtlsdr 2 136975000', 'vdlm2dec -r 0 136975000', 'acarsdec -r 0 --gain 1 131.55 --rtlsdr 2',
  ]) assert.throws(() => convert(bad, true), undefined, bad);
});

test('the release accepts only one UDP NMEA destination and one port per ADS-B format', () => {
  assert.throws(() => convert('AIS-catcher -u chart 10110 -u log 10111', true), /relay/);
  assert.throws(() => convert('readsb --net-bo-port 30005 --net-bo-port 31005', true), /one listening port/);
  assert.throws(() => convert('readsb --net-bo-port 30005 --net-sbs-port 30005', true), /different listening ports/);
  assert.match(convert('dump1090 --net-bo-port 30005 --net-sbs-port 30003', true).code,
    /--beast 127.0.0.1:30005 --sbs 127.0.0.1:30003/);
});

test('distinguish public feed protocols and retain the local AIS chart output', () => {
  const raw = 'AIS-catcher -u feed.airframes.io 5597 -u 127.0.0.1 10110';
  assert.match(convert(raw, true).code, /--nmea-udp 127.0.0.1:10110/);
  assert.doesNotMatch(convert(raw, true).code, /--feed-airframes/);
  assert.match(convert(raw, true).notes.join(' '), /station ID/);
  assert.throws(() => convert(raw.replace('5597', '5599')), /protocol/);
  assert.throws(() => convert(samples.dumpvdl2.replace('127.0.0.1,port=15555','feed.airframes.io,port=5553')), /protocol/);
});

test('explicit frequency units select the same channel regardless of case and scale', () => {
  const cmd = 'dumpvdl2 --rtlsdr 0 ';
  const expected = convert(cmd + '136975000').code;
  for (const freq of ['136975000Hz', '136975000HZ', '136975kHz', '136.975MHz', '0.136975GHz']) {
    assert.equal(convert(cmd + freq).code, expected, freq);
  }
  assert.equal(convert(samples['Observer IQ'].replace('11385.5', '11385500Hz')).code,
    convert(samples['Observer IQ']).code);
});
