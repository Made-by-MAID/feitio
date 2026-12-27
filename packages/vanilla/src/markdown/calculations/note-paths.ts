/** The folder of a path, with its slash at the end ("tasks/a.md" is "tasks/"), or "" at the root. */
export function folderOf(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash === -1 ? '' : path.slice(0, slash + 1);
}

/** The last part of a path: the file's name ("tasks/a.md" is "a.md"). */
export function fileOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/** A path with "." and ".." worked out and no empty parts; undefined when it climbs past the root. */
export function normalPath(path: string): string | undefined {
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (!parts.length) return undefined;
      parts.pop();
    } else parts.push(part);
  }
  return parts.join('/');
}

/**
 * The path a link written in the note at `from` leads to, from the root: relative to the note's
 * folder, or from the root when it starts with "/". Undefined when it climbs past the root.
 */
export function resolvePath(from: string, target: string): string | undefined {
  return normalPath(target.startsWith('/') ? target : `${folderOf(from)}${target}`);
}

/** The relative path from the note at `from` to the note at `to` ("../career/rules.md"). */
export function relativePath(from: string, to: string): string {
  const here = (normalPath(folderOf(from)) ?? '').split('/').filter(Boolean);
  const there = (normalPath(to) ?? to).split('/');
  let same = 0;
  while (same < here.length && same < there.length - 1 && here[same] === there[same]) same += 1;
  return [...here.slice(same).map(() => '..'), ...there.slice(same)].join('/');
}

/** A name without its ".md". */
export function withoutMd(name: string): string {
  return name.replace(/\.md$/i, '');
}
