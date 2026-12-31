/**
 * The number a phone should ring for one written the way people write them: the first, if there are two, without any
 * extension, and without the "(0)" in "+44 (0)1234 567890", which only people dialling from inside the UK press.
 */
export function telephoneLink(written: string): string {
  const [first = ""] = written.split(/[/,;]|\bor\b|\bext\b|\bx\s*\d/i);
  const international = first.trim().startsWith("+");
  return `tel:${(international ? first.replace(/\(0\)/, "") : first).replace(/[^+\d]/g, "")}`;
}
