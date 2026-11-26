/** CG-3: Strip HTML tags, markdown links, and raw URLs from text. */
export function stripLinksAndHtml(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/[^\s]+/g, "");
}
