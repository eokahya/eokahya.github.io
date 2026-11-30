/**
 * The companion page is written once, with Turkish and English side by side (`lang="tr"` / `lang="en"`
 * on sibling elements). At build time each language's page keeps only its own elements, so every URL
 * serves a single-language document. `aria-label="Türkçe||English"` attributes are split the same way,
 * and `%%NAME%%` placeholders are filled from `values`.
 */
import type { Lang } from '../../i18n';

const OPEN = /<([a-zA-Z][\w-]*)\b[^>]*\slang="(tr|en)"[^>]*>/g;

function closingIndex(html: string, tag: string, from: number): number {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g');
  re.lastIndex = from;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  throw new Error(`Unclosed <${tag}> in the companion markup`);
}

export function localise(html: string, lang: Lang, values: Record<string, string>): string {
  const drop = lang === 'tr' ? 'en' : 'tr';
  let out = html;
  for (;;) {
    OPEN.lastIndex = 0;
    let m: RegExpExecArray | null;
    let cut: [number, number] | null = null;
    while ((m = OPEN.exec(out))) {
      if (m[2] !== drop) continue;
      cut = [m.index, closingIndex(out, m[1]!, m.index + m[0].length)];
      break;
    }
    if (!cut) break;
    out = out.slice(0, cut[0]) + out.slice(cut[1]);
  }
  out = out.replace(/aria-label="([^"|]*)\|\|([^"]*)"/g, (_s, tr: string, en: string) => `aria-label="${lang === 'tr' ? tr : en}"`);
  out = out.replace(/%%([A-Z_]+)%%/g, (s, key: string) => {
    if (!(key in values)) throw new Error(`Missing value for ${s} in the companion markup`);
    return values[key]!;
  });
  return out;
}
