/*
 * URL slugs for station pages. A slug starts with the GIOŚ station id, so it
 * stays unique and stable even when two stations share a name, and continues
 * with the name in plain ASCII for readable addresses.
 */

const POLISH: Record<string, string> = {
  ą: 'a',
  ć: 'c',
  ę: 'e',
  ł: 'l',
  ń: 'n',
  ó: 'o',
  ś: 's',
  ź: 'z',
  ż: 'z',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (letter) => POLISH[letter] ?? letter)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

export function stationSlug(id: number, name: string): string {
  const tail = slugify(name);
  return tail ? `${id}-${tail}` : String(id);
}

export function idFromSlug(slug: string): number | null {
  const match = /^(\d+)/.exec(slug);
  return match ? Number(match[1]) : null;
}
