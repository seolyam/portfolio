export type Part = { text: string; href?: string };

const URL_RE = /https:\/\/[^\s<>"')]+/g;

/** Splits an answer into text and https links, so links render as anchors
 *  without ever rendering model output as HTML. */
export function splitLinks(text: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    // Sentence punctuation or markdown right after a link belongs to the sentence.
    const url = m[0].replace(/[.,;:!?*\]`…]+$/, "");
    if (!URL.canParse(url)) continue;
    const start = m.index ?? 0;
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ text: url, href: url });
    last = start + url.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
