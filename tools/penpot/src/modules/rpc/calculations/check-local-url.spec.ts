import { describe, expect, test } from 'bun:test';
import { checkLocalUrl } from './check-local-url.ts';

describe('checkLocalUrl', () => {
  test('takes Penpot on this machine', () => {
    expect(checkLocalUrl('http://127.0.0.1:9001')).toBe('http://127.0.0.1:9001');
    expect(checkLocalUrl('http://127.0.0.1:9001/')).toBe('http://127.0.0.1:9001');
  });

  test('refuses anywhere else: the token must not leave the machine', () => {
    expect(() => checkLocalUrl('https://henriques-mac-mini.tail0d3645.ts.net:9001')).toThrow(
      '127.0.0.1',
    );
    expect(() => checkLocalUrl('http://localhost.evil.com:9001')).toThrow('127.0.0.1');
    expect(() => checkLocalUrl('http://127.0.0.1@evil.com')).toThrow('127.0.0.1');
  });
});
