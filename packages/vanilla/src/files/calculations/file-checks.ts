/** What a file can show of itself: a picture, a PDF, or nothing but its type. */
export type FileKind = 'image' | 'pdf' | 'other';

/** The little a check needs to know about a file (a File has all three). */
export interface FileFacts {
  name: string;
  type: string;
  size: number;
}

/** The rules of a FileInput: the browser's accept, the largest size in bytes, one file or many. */
export interface FileRules {
  accept: string;
  maxSize?: number;
  multiple: boolean;
}

/** The words of a refusal: the two templates ({name}, {types}, {size}) and what fills them. */
export interface RefusalWords {
  typeError: string;
  sizeError: string;
  types: string;
  size: string;
}

const IMAGES = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'svg'];

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/** The kind of a file, by its MIME type or, without one, by the extension of its name. */
export function fileKind(name: string, type = ''): FileKind {
  const extension = extensionOf(name);
  if (type.startsWith('image/') || IMAGES.includes(extension)) return 'image';
  if (type === 'application/pdf' || extension === 'pdf') return 'pdf';
  return 'other';
}

/** The type as a Thumbnail writes it: the extension in capitals, four letters at most ("PDF"). */
export function fileTypeLabel(name: string, type = ''): string {
  const extension = extensionOf(name) || (type.split('/')[1] ?? '');
  return extension.slice(0, 4).toUpperCase();
}

/** A size as a person reads it: 820 B, 84 KB, 1,8 MB; one decimal at most, in the language's sign. */
export function fileSize(bytes: number, lang = 'pt-BR'): string {
  if (bytes < 1024) return `${bytes} B`;
  const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  if (bytes < 1024 * 1024) return `${number.format(Math.round(bytes / 1024))} KB`;
  return `${number.format(bytes / (1024 * 1024))} MB`;
}

/** Whether accept (".png,image/*,application/pdf") takes this file, the way the browser reads it. */
export function acceptsFile(file: FileFacts, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const extension = `.${extensionOf(file.name)}`;
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return rule === extension;
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/** The accepted types in words, when the page gives none: ".png,image/webp" is "PNG, WEBP". */
export function typesFromAccept(accept: string): string {
  return accept
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean)
    .map((rule) => {
      if (rule.startsWith('.')) return rule.slice(1).toUpperCase();
      const [family, subtype] = rule.split('/');
      return subtype === '*' ? (family ?? '') : (subtype ?? '').toUpperCase();
    })
    .join(', ');
}

/** Puts each value in the braces that name it: "{name}" becomes the file's name. */
export function fillWords(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

/**
 * Checks files one by one: the indexes of the ones that go on, and for each refused one its name and
 * the reason, in words. With one file only, the first is checked and the others are left out.
 */
export function checkFiles(
  files: readonly FileFacts[],
  rules: FileRules,
  words: RefusalWords,
): { accepted: number[]; refused: string[] } {
  const accepted: number[] = [];
  const refused: string[] = [];
  const chosen = rules.multiple ? files : files.slice(0, 1);
  for (const [index, file] of chosen.entries()) {
    const values = { name: file.name, types: words.types, size: words.size };
    if (!acceptsFile(file, rules.accept)) refused.push(fillWords(words.typeError, values));
    else if (rules.maxSize !== undefined && file.size > rules.maxSize)
      refused.push(fillWords(words.sizeError, values));
    else accepted.push(index);
  }
  return { accepted, refused };
}
