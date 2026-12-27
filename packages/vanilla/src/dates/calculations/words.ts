/** Fills {name} in a sentence with its value: "De {from} a {to}" with from and to. */
export function fillWords(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}

/** How many days a range has, in words: "1 dia" for one, "6 dias" for more ({n} is the number). */
export function daysWords(count: number, one: string, many: string): string {
  return fillWords(count === 1 ? one : many, { n: count });
}
