import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addressOf, videoLink } from './links.ts'

test('manual address accepts only a bounded IPv4 socket', () => {
  assert.equal(addressOf(' 192.168.1.2:8888 '), '192.168.1.2:8888')
  for (const value of ['256.0.0.1:1', 'localhost:3030', '10.0.0.1:65536', '1.2.3.4:0', '10.0.0.1:8/x']) {
    assert.equal(addressOf(value), '')
  }
})

test('preserves signed HTTPS video links and distinguishes web pages', () => {
  const url = 'https://media.example.org/video.m3u8?token=example%2Fvalue&x=1'
  assert.equal(videoLink(url, false), url)
  assert.equal(videoLink('https://media.example.org/a.mp4', false), 'https://media.example.org/a.mp4')
  for (const value of ['javascript:alert(1)', 'file:///a.mp4', 'https://x/y?z=.mp4', 'https://u:p@a/movie.mp4']) {
    assert.equal(videoLink(value, false), '')
  }
})

test('only extracts a simple iframe URL, discarding the entire markup', () => {
  const frame = '<iframe src="https://example.org/embed/1"></iframe>'
  assert.equal(videoLink(frame, true), 'https://example.org/embed/1')
  assert.equal(videoLink(frame, false), '')
  assert.equal(videoLink(frame + '<script>x</script>', true), '')
  assert.equal(videoLink('<iframe src="javascript:alert(1)"></iframe>', true), '')
})
