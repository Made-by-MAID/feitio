import { describe, expect, test } from 'bun:test';
import { uuidFromName } from './uuid-from-name.ts';

describe('uuidFromName', () => {
  test('gives the RFC 4122 version 5 uuid of a name in the URL namespace', () => {
    // Known vector: uuidv5('https://example.com', URL namespace).
    expect(uuidFromName('https://example.com')).toBe('4fd35a71-71ef-5a55-a9d9-aa75c889a6d0');
  });

  test('is the same for the same name and different for another', () => {
    expect(uuidFromName('feitio:button')).toBe(uuidFromName('feitio:button'));
    expect(uuidFromName('feitio:button')).not.toBe(uuidFromName('feitio:tag'));
  });
});
