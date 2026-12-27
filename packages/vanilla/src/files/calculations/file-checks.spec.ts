import { expect, test } from 'bun:test';
import {
  acceptsFile,
  checkFiles,
  fileKind,
  fileSize,
  fileTypeLabel,
  fillWords,
  typesFromAccept,
} from './file-checks.ts';

test('the kind of a file comes from its type, or else from its name', () => {
  expect(fileKind('photo.PNG')).toBe('image');
  expect(fileKind('scan', 'image/webp')).toBe('image');
  expect(fileKind('research.pdf')).toBe('pdf');
  expect(fileKind('x', 'application/pdf')).toBe('pdf');
  expect(fileKind('notes.docx')).toBe('other');
  expect(fileKind('README')).toBe('other');
});

test('the type label is the extension in capitals, short, or the type from the MIME', () => {
  expect(fileTypeLabel('research.pdf')).toBe('PDF');
  expect(fileTypeLabel('notes.docx')).toBe('DOCX');
  expect(fileTypeLabel('archive.verylongext')).toBe('VERY');
  expect(fileTypeLabel('scan', 'application/pdf')).toBe('PDF');
  expect(fileTypeLabel('README')).toBe('');
});

test('a size reads in B, KB or MB, with the decimal sign of the language and no invented decimals', () => {
  expect(fileSize(820)).toBe('820 B');
  expect(fileSize(86_016)).toBe('84 KB');
  expect(fileSize(1_887_437)).toBe('1,8 MB');
  expect(fileSize(1_887_437, 'en')).toBe('1.8 MB');
  expect(fileSize(10 * 1024 * 1024, 'en')).toBe('10 MB');
});

test('accept takes extensions, exact types and families, like the browser', () => {
  const png = { name: 'a.png', type: 'image/png', size: 1 };
  const gif = { name: 'banner.GIF', type: 'image/gif', size: 1 };
  expect(acceptsFile(png, '')).toBe(true);
  expect(acceptsFile(png, '.png, .jpg')).toBe(true);
  expect(acceptsFile(gif, '.png,.jpg')).toBe(false);
  expect(acceptsFile(gif, '.gif')).toBe(true);
  expect(acceptsFile(gif, 'image/*')).toBe(true);
  expect(acceptsFile(gif, 'image/png,image/webp')).toBe(false);
  expect(acceptsFile({ name: 'x.pdf', type: 'application/pdf', size: 1 }, 'image/*')).toBe(false);
});

test('the types in words come from accept when the page gives none', () => {
  expect(typesFromAccept('.png,.jpg,image/webp')).toBe('PNG, JPG, WEBP');
  expect(typesFromAccept('image/*, .pdf')).toBe('image, PDF');
  expect(typesFromAccept('')).toBe('');
});

test('fillWords puts the values in the braces it names and leaves the others', () => {
  expect(fillWords('“{name}” não entrou: use {types}.', { name: 'a.gif', types: 'PNG' })).toBe(
    '“a.gif” não entrou: use PNG.',
  );
  expect(fillWords('{name} {unknown}', { name: 'x' })).toBe('x {unknown}');
});

test('checkFiles keeps the good files and says, for each refused one, its name and why', () => {
  const files = [
    { name: 'art.png', type: 'image/png', size: 2_000 },
    { name: 'banner.gif', type: 'image/gif', size: 2_000 },
    { name: 'huge.jpg', type: 'image/jpeg', size: 20_000_000 },
  ];
  const words = {
    typeError: '“{name}” was not added: use {types}.',
    sizeError: '“{name}” was not added: it is over {size}.',
    types: 'PNG or JPG',
    size: '10 MB',
  };
  const result = checkFiles(
    files,
    { accept: '.png,.jpg', maxSize: 10_000_000, multiple: true },
    words,
  );
  expect(result.accepted).toEqual([0]);
  expect(result.refused).toEqual([
    '“banner.gif” was not added: use PNG or JPG.',
    '“huge.jpg” was not added: it is over 10 MB.',
  ]);
});

test('one file only: the first is checked and the rest left out without a word', () => {
  const files = [
    { name: 'a.png', type: 'image/png', size: 1 },
    { name: 'b.png', type: 'image/png', size: 1 },
  ];
  const words = { typeError: '', sizeError: '', types: '', size: '' };
  expect(checkFiles(files, { accept: '', multiple: false }, words)).toEqual({
    accepted: [0],
    refused: [],
  });
});
